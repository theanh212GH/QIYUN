(function (root) {
  const V1_KEY = 'qiyun-progress-v1';
  const MIG_PREFIX = 'qiyun-v2-migrated:';
  const CACHE_PREFIX = 'qiyun-v2-cache:';

  function parseV1State(storage) {
    try {
      const raw = storage.getItem(V1_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const completedDays = Array.isArray(parsed.completedDays)
        ? parsed.completedDays.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 365)
        : [];
      const notes = typeof parsed.notes === 'string' ? parsed.notes : '';
      const quizPassed = Boolean(parsed.quizPassed);
      const hasValidData = completedDays.length > 0 || notes.trim().length > 0 || quizPassed;
      if (!hasValidData) return null;
      return { completedDays, notes, quizPassed, started: parsed.started || '2026-12-06' };
    } catch {
      return null;
    }
  }

  // Nạp dữ liệu V1 vào cache V2 cục bộ (không bao giờ xóa V1_KEY)
  function mergeV1IntoLocalCache(localState, storage) {
    const v1 = parseV1State(storage);
    if (!v1) return { state: localState, importedV1: false };
    let changed = false;
    v1.completedDays.forEach((d) => {
      if (!localState.progress[d] || !localState.progress[d].completed) {
        localState.progress[d] = {
          day_number: d,
          completed: true,
          score: d === 1 && v1.quizPassed ? 1 : 0,
          progress_data: { migrated_from_v1: true, quizPassed: d === 1 ? v1.quizPassed : false }
        };
        changed = true;
      }
    });
    if (v1.notes.trim() && !localState.notes[1]) {
      localState.notes[1] = v1.notes.trim();
      changed = true;
    }
    return { state: localState, importedV1: changed };
  }

  // Hàm migration an toàn lên Supabase (chỉ chạy khi người dùng chủ động đăng nhập đồng bộ)
  async function migrateV1ToCloud({ sb, user, storage }) {
    if (!sb || !user || !user.id) return { status: 'not_ready', message: '' };
    const markerKey = MIG_PREFIX + user.id;
    if (storage.getItem(markerKey) === '1') {
      return { status: 'already_migrated', message: '' };
    }

    const v1 = parseV1State(storage);
    if (!v1) {
      return {
        status: 'no_v1_data',
        message: 'Thiết bị này chưa có dữ liệu V1 cũ (nếu dữ liệu Day 1 nằm trên máy tính, hãy đăng nhập trên máy tính để tự động chuyển lên).'
      };
    }

    const daysToMigrate = Array.from(new Set([
      ...v1.completedDays,
      ...(v1.notes.trim() || v1.quizPassed ? [1] : [])
    ]));

    const [{ data: existingProg, error: pe }, { data: existingNotes, error: ne }, { data: existingQuizzes, error: qe }] = await Promise.all([
      sb.from('user_progress').select('day_number, completed, progress_data, updated_at').eq('user_id', user.id),
      sb.from('study_notes').select('id, day_number, note, updated_at').eq('user_id', user.id),
      sb.from('quiz_results').select('id, day_number, score, answers').eq('user_id', user.id)
    ]);

    if (pe) throw pe;
    if (ne) throw ne;
    if (qe) throw qe;

    const progMap = new Map((existingProg || []).map((r) => [r.day_number, r]));
    for (const dayNum of daysToMigrate) {
      const cloudRow = progMap.get(dayNum);
      const localCompleted = v1.completedDays.includes(dayNum);
      if (cloudRow && cloudRow.completed) continue;

      const { error: upErr } = await sb.from('user_progress').upsert({
        user_id: user.id,
        day_number: dayNum,
        completed: cloudRow ? Boolean(cloudRow.completed || localCompleted) : localCompleted,
        progress_data: {
          ...(cloudRow && cloudRow.progress_data ? cloudRow.progress_data : {}),
          migrated_from_v1: true,
          quizPassed: dayNum === 1 ? Boolean(v1.quizPassed) : false
        }
      }, { onConflict: 'user_id,day_number' });
      if (upErr) throw upErr;
    }

    if (v1.notes.trim()) {
      const cloudDay1Note = (existingNotes || []).find((n) => n.day_number === 1 && n.note && n.note.trim());
      if (!cloudDay1Note) {
        const { error: noteErr } = await sb.from('study_notes').insert({
          user_id: user.id,
          day_number: 1,
          note: v1.notes.trim()
        });
        if (noteErr) throw noteErr;
      }
    }

    if (v1.quizPassed) {
      const cloudDay1Quiz = (existingQuizzes || []).find((q) => q.day_number === 1);
      if (!cloudDay1Quiz) {
        const { error: quizErr } = await sb.from('quiz_results').insert({
          user_id: user.id,
          day_number: 1,
          score: 1,
          answers: [{ migrated_from_v1: true, passed: true }]
        });
        if (quizErr) throw quizErr;
      }
    }

    storage.setItem(markerKey, '1');
    return {
      status: 'migrated',
      message: 'Đã chuyển an toàn dữ liệu V1 (Day 01 & ghi chú) lên tài khoản đám mây. Dữ liệu gốc trên máy vẫn được giữ nguyên.'
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { V1_KEY, MIG_PREFIX, CACHE_PREFIX, parseV1State, mergeV1IntoLocalCache, migrateV1ToCloud };
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const $ = (id) => document.getElementById(id);
  let sb = null;
  let user = null;
  let currentDay = 1;
  let cloudState = { progress: {}, notes: {}, quizzes: [] };
  let quizPassedCurrent = false;
  let mediaRecorder = null;
  let audioChunks = [];
  let lastAudioUrl = null;

  function getCacheKey() {
    return CACHE_PREFIX + (user ? user.id : 'local');
  }

  function loadLocalCache() {
    let base = { progress: {}, notes: {}, quizzes: [] };
    try {
      const raw = localStorage.getItem(getCacheKey()) || localStorage.getItem(CACHE_PREFIX + 'local');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.progress) base = parsed;
      }
    } catch {}
    const merged = mergeV1IntoLocalCache(base, localStorage);
    if (merged.importedV1) {
      try { localStorage.setItem(getCacheKey(), JSON.stringify(merged.state)); } catch {}
    }
    return merged.state;
  }

  function saveLocalCache() {
    try {
      localStorage.setItem(getCacheKey(), JSON.stringify(cloudState));
      localStorage.setItem(CACHE_PREFIX + 'local', JSON.stringify(cloudState));
    } catch {}
  }

  function setMsg(id, text) {
    const el = $(id);
    if (el) el.textContent = text;
  }

  function switchTab(tabId) {
    document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
    const target = $(tabId);
    if (target) target.classList.remove('hidden');
    document.querySelectorAll('nav button').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
  }

  // --- 5 CHỨC NĂNG ÂM THANH ---
  function speakText(text) {
    if (!('speechSynthesis' in window)) {
      alert('Trình duyệt hoặc thiết bị này chưa hỗ trợ đọc văn bản tiếng Nhật (SpeechSynthesis).');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ja-JP';
    utter.rate = Number($('speechRate').value || 1);
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const jpVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja'));
    if (jpVoice) utter.voice = jpVoice;
    window.speechSynthesis.speak(utter);
  }

  function speakDialogue(lines) {
    if (!('speechSynthesis' in window)) {
      alert('Trình duyệt này chưa hỗ trợ phát âm tiếng Nhật.');
      return;
    }
    window.speechSynthesis.cancel();
    const rate = Number($('speechRate').value || 1);
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const jpVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja'));
    lines.forEach((line) => {
      const u = new SpeechSynthesisUtterance(line);
      u.lang = 'ja-JP';
      u.rate = rate;
      if (jpVoice) u.voice = jpVoice;
      window.speechSynthesis.speak(u);
    });
  }

  function pickAudioMimeType() {
    if (!window.MediaRecorder || typeof MediaRecorder.isTypeSupported !== 'function') return '';
    const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
    return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || '';
  }

  async function startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      setMsg('speechResult', 'Trình duyệt này không hỗ trợ ghi âm (MediaRecorder).');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      const mimeType = pickAudioMimeType();
      mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
        if (lastAudioUrl) URL.revokeObjectURL(lastAudioUrl);
        lastAudioUrl = URL.createObjectURL(blob);
        const player = $('playback');
        player.src = lastAudioUrl;
        player.classList.remove('hidden');
        stream.getTracks().forEach((t) => t.stop());
        setMsg('speechResult', 'Đã ghi âm xong. Bấm nút Play bên trên để nghe lại và tự so sánh với giọng mẫu.');
      };
      mediaRecorder.start();
      $('recordBtn').disabled = true;
      $('stopRecordBtn').disabled = false;
      setMsg('speechResult', 'Đang ghi âm... Hãy đọc to câu tiếng Nhật.');
    } catch (e) {
      setMsg('speechResult', 'Không truy cập được microphone: ' + (e.message || e));
    }
  }

  function stopRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      $('recordBtn').disabled = false;
      $('stopRecordBtn').disabled = true;
    }
  }

  function startSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMsg('speechResult', 'Trình duyệt/iPhone Safari hiện tại không hỗ trợ nhận diện giọng nói Web SpeechRecognition. Bạn vẫn có thể dùng nút Ghi âm & Nghe lại ngay phía trên.');
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'ja-JP';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        setMsg('speechResult', `Hệ thống nghe được: 「${transcript}」 (tham khảo nhận diện tự động, không thay thế chấm âm vị chuyên sâu).`);
      };
      rec.onerror = (e) => {
        setMsg('speechResult', `Chưa nhận diện được (${e.error}). Hãy nói rõ hơn hoặc dùng tính năng Ghi âm.`);
      };
      rec.start();
      setMsg('speechResult', 'Đang lắng nghe tiếng Nhật (ja-JP)... Hãy đọc câu mẫu.');
    } catch (e) {
      setMsg('speechResult', 'Không khởi chạy được nhận diện giọng nói: ' + (e.message || e));
    }
  }

  // --- HIỂN THỊ GIAO DIỆN & BÀI HỌC ---
  function getCompletedDaysList() {
    return Object.keys(cloudState.progress)
      .map(Number)
      .filter((d) => cloudState.progress[d] && cloudState.progress[d].completed)
      .sort((a, b) => a - b);
  }

  function calculateStreak(completedDays) {
    if (!completedDays.length) return 0;
    let streak = 1;
    for (let i = completedDays.length - 1; i > 0; i--) {
      if (completedDays[i] - completedDays[i - 1] === 1) streak++;
      else break;
    }
    return streak;
  }

  function renderOverviewAndStats() {
    const completed = getCompletedDaysList();
    const count = completed.length;
    const pct = Math.round((count / 365) * 100);
    const nextDay = Math.min(count ? Math.max(...completed) + 1 : 1, 365);

    $('completedCount').textContent = `${count} ngày`;
    $('streakCount').textContent = `${calculateStreak(completed)} ngày`;
    $('dayLabel').textContent = `Day ${String(currentDay).padStart(2, '0')} / 365`;
    $('progressBar').style.width = `${(count / 365) * 100}%`;
    $('pCompleted').textContent = `${count} / 365 ngày (${pct}%)`;
    $('pQuizzes').textContent = `${(cloudState.quizzes || []).length} lượt`;
    $('jumpTodayBtn').textContent = `Tiếp tục bài học (Day ${String(nextDay).padStart(2, '0')})`;
    $('jumpTodayBtn').onclick = () => {
      currentDay = nextDay;
      renderLesson();
      switchTab('study');
    };

    const stageList = $('stageCards');
    stageList.innerHTML = window.QIYUN_CURRICULUM.STAGES.map((st) => {
      const doneInStage = completed.filter((d) => d >= st.days[0] && d <= st.days[1]).length;
      const totalInStage = st.days[1] - st.days[0] + 1;
      return `
        <div class="panel stage-card" data-start-day="${st.days[0]}">
          <div class="row-between">
            <b>${st.code} · ${st.title}</b>
            <span class="tag">${st.jlpt} · ${doneInStage}/${totalInStage} ngày</span>
          </div>
          <p class="muted" style="margin:6px 0 0">Ngày ${st.days[0]}–${st.days[1]} · ${st.desc}</p>
        </div>
      `;
    }).join('');
    stageList.querySelectorAll('[data-start-day]').forEach((el) => {
      el.addEventListener('click', () => {
        currentDay = Number(el.dataset.startDay);
        renderLesson();
        switchTab('study');
      });
    });

    renderRoadmapGrid(completed);
    renderHistoryList();
  }

  function renderRoadmapGrid(completed) {
    const stageFilter = Number($('stageFilter').value || 0);
    const container = $('roadmapGrid');
    const doneSet = new Set(completed);
    const days = [];
    for (let d = 1; d <= 365; d++) {
      const st = window.QIYUN_CURRICULUM.getStageForDay(d);
      if (stageFilter && st.id !== stageFilter) continue;
      days.push(d);
    }
    container.innerHTML = days.map((d) => {
      const isDone = doneSet.has(d);
      const isCur = d === currentDay;
      return `<button class="day-chip ${isDone ? 'done' : ''} ${isCur ? 'current' : ''}" data-day="${d}" title="Day ${d} (${window.QIYUN_CURRICULUM.formatDateForDay(d)})">${d}</button>`;
    }).join('');
    container.querySelectorAll('.day-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentDay = Number(btn.dataset.day);
        renderLesson();
        switchTab('study');
      });
    });
  }

  function renderLesson() {
    const lesson = window.QIYUN_CURRICULUM.getLesson(currentDay);
    const isDone = Boolean(cloudState.progress[currentDay] && cloudState.progress[currentDay].completed);
    quizPassedCurrent = Boolean(cloudState.progress[currentDay] && cloudState.progress[currentDay].progress_data && cloudState.progress[currentDay].progress_data.quizPassed);

    $('dayLabel').textContent = `Day ${String(lesson.day).padStart(2, '0')} / 365`;
    $('lessonTag').textContent = `DAY ${String(lesson.day).padStart(2, '0')} · ${lesson.dateStr} · ${lesson.stage.jlpt}`;
    $('lessonTitle').textContent = lesson.title;
    $('lessonSubtitle').textContent = `${lesson.subtitle} · ${lesson.focus}`;
    $('daySelect').value = String(lesson.day);

    $('samplesBox').innerHTML = lesson.samples.map((s, idx) => `
      <div class="sample">
        <div class="row-between">
          <div class="jp">${s.jp}</div>
          <button class="icon-btn" data-say-idx="${idx}" title="Nghe cả câu">🔊 Nghe câu</button>
        </div>
        <div class="reading">${s.reading}</div>
        <div class="translation">${s.vi}</div>
        <div class="cn">中文：${s.cn} &nbsp;|&nbsp; EN: ${s.en}</div>
      </div>
    `).join('');
    $('samplesBox').querySelectorAll('[data-say-idx]').forEach((btn) => {
      btn.addEventListener('click', () => speakText(lesson.samples[Number(btn.dataset.sayIdx)].jp));
    });
    $('playAllDialogue').onclick = () => speakDialogue(lesson.samples.map((s) => s.jp));

    $('grammarTitle').textContent = lesson.grammar.title;
    $('grammarVi').innerHTML = lesson.grammar.vi;
    $('grammarCn').textContent = lesson.grammar.cn;

    $('vocabBox').innerHTML = lesson.vocab.map((w, idx) => `
      <div class="word-row">
        <div>
          <b>${w.jp}</b>
          <small>${w.kana}</small>
        </div>
        <div>
          <div>${w.vi}</div>
          <small>中文：${w.cn}</small>
        </div>
        <button class="icon-btn" data-word-idx="${idx}" title="Nghe từ vựng">🔊</button>
      </div>
    `).join('');
    $('vocabBox').querySelectorAll('[data-word-idx]').forEach((btn) => {
      btn.addEventListener('click', () => speakText(lesson.vocab[Number(btn.dataset.wordIdx)].jp));
    });

    $('practiceReading').textContent = lesson.practice.readingVi;
    $('practiceWriting').textContent = lesson.practice.writingPrompt;

    $('quizQuestion').textContent = lesson.quiz.question;
    $('quizOptions').innerHTML = lesson.quiz.options.map((o) => `
      <label class="choice"><input type="radio" name="quiz" value="${o.key}"> ${o.text}</label>
    `).join('');
    $('quizFeedback').classList.add('hidden');
    $('quizFeedback').textContent = '';

    $('notesInput').value = cloudState.notes[currentDay] || '';
    $('finishDayBtn').textContent = isDone ? `Đã hoàn thành Day ${String(currentDay).padStart(2, '0')} (Cập nhật lại)` : `Lưu ghi chú & Hoàn thành Day ${String(currentDay).padStart(2, '0')}`;
  }

  function renderHistoryList() {
    const listEl = $('historyList');
    const items = (cloudState.quizzes || []).slice(0, 10);
    if (!items.length) {
      listEl.innerHTML = '<p class="muted">Chưa có lịch sử kiểm tra nào được lưu.</p>';
      return;
    }
    listEl.innerHTML = items.map((q) => {
      const dt = q.created_at ? new Date(q.created_at).toLocaleString('vi-VN') : 'Đã lưu';
      return `<div class="history-item"><b>Day ${String(q.day_number).padStart(2, '0')}</b> · Điểm: ${q.score}/1 <span class="muted">(${dt})</span></div>`;
    }).join('');
  }

  function updateAuthBannerUI() {
    if (user) {
      $('userEmail').textContent = `Đã đồng bộ: ${user.email}`;
      $('syncBtn').classList.remove('hidden');
      $('logoutBtn').classList.remove('hidden');
      $('openSyncTabBtn').classList.add('hidden');
    } else {
      $('userEmail').textContent = 'Học trực tiếp trên máy (Không cần đăng nhập)';
      $('syncState').textContent = 'Dữ liệu tự động lưu trên thiết bị này';
      $('syncBtn').classList.add('hidden');
      $('logoutBtn').classList.add('hidden');
      $('openSyncTabBtn').classList.remove('hidden');
    }
  }

  // --- ĐỒNG BỘ SUPABASE (TÙY CHỌN) ---
  async function syncAll() {
    if (!user || !sb) return;
    setMsg('syncState', 'Đang đồng bộ...');
    try {
      const migResult = await migrateV1ToCloud({ sb, user, storage: localStorage });
      if (migResult.message) {
        $('migrationBanner').textContent = migResult.message;
        $('migrationBanner').classList.remove('hidden');
      }

      const [{ data: prog, error: pe }, { data: notes, error: ne }, { data: quizzes, error: qe }] = await Promise.all([
        sb.from('user_progress').select('day_number, completed, score, progress_data, updated_at').eq('user_id', user.id),
        sb.from('study_notes').select('day_number, note, updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }),
        sb.from('quiz_results').select('day_number, score, answers, created_at').eq('user_id', user.id).order('created_at', { ascending: false })
      ]);
      if (pe) throw pe;
      if (ne) throw ne;
      if (qe) throw qe;

      const progMap = { ...cloudState.progress };
      (prog || []).forEach((r) => {
        if (!progMap[r.day_number] || r.completed) progMap[r.day_number] = r;
      });

      const notesMap = { ...cloudState.notes };
      (notes || []).forEach((n) => {
        if (n.note && !notesMap[n.day_number]) notesMap[n.day_number] = n.note;
      });

      cloudState = { progress: progMap, notes: notesMap, quizzes: quizzes || cloudState.quizzes || [] };
      saveLocalCache();
      renderOverviewAndStats();
      renderLesson();
      setMsg('syncState', 'Đã đồng bộ đám mây ✓');
    } catch (e) {
      cloudState = loadLocalCache();
      renderOverviewAndStats();
      renderLesson();
      setMsg('syncState', 'Đang lưu trên máy (chưa đồng bộ được: ' + (e.message || e) + ')');
    }
  }

  async function saveCurrentDay(markComplete) {
    const lesson = window.QIYUN_CURRICULUM.getLesson(currentDay);
    const noteText = $('notesInput').value.trim();
    if (markComplete && !quizPassedCurrent && !(cloudState.progress[currentDay] && cloudState.progress[currentDay].completed)) {
      alert('Hãy chọn đáp án và bấm "Chấm câu trả lời" đúng trước khi đánh dấu hoàn thành bài nhé.');
      return;
    }

    const completedFlag = markComplete ? true : Boolean(cloudState.progress[currentDay] && cloudState.progress[currentDay].completed);
    cloudState.notes[currentDay] = noteText;
    cloudState.progress[currentDay] = {
      day_number: currentDay,
      completed: completedFlag,
      score: quizPassedCurrent ? 1 : 0,
      progress_data: { quizPassed: quizPassedCurrent }
    };
    if (markComplete && quizPassedCurrent) {
      cloudState.quizzes = [
        { day_number: currentDay, score: 1, created_at: new Date().toISOString() },
        ...(cloudState.quizzes || [])
      ];
    }
    saveLocalCache();
    renderOverviewAndStats();
    renderLesson();

    if (!user || !sb) {
      setMsg('syncState', `Đã lưu Day ${String(currentDay).padStart(2, '0')} trên thiết bị này ✓`);
      alert(`Đã lưu thành công Day ${String(currentDay).padStart(2, '0')} trên thiết bị này!`);
      return;
    }

    try {
      setMsg('syncState', 'Đang lưu...');
      const { error: pe } = await sb.from('user_progress').upsert({
        user_id: user.id,
        day_number: currentDay,
        completed: completedFlag,
        score: quizPassedCurrent ? 1 : 0,
        progress_data: { quizPassed: quizPassedCurrent }
      }, { onConflict: 'user_id,day_number' });
      if (pe) throw pe;

      const { data: oldNotes, error: fe } = await sb.from('study_notes').select('id').eq('user_id', user.id).eq('day_number', currentDay);
      if (fe) throw fe;
      if (oldNotes && oldNotes.length) {
        const { error: ue } = await sb.from('study_notes').update({ note: noteText }).eq('id', oldNotes[0].id);
        if (ue) throw ue;
      } else if (noteText) {
        const { error: ie } = await sb.from('study_notes').insert({ user_id: user.id, day_number: currentDay, note: noteText });
        if (ie) throw ie;
      }

      if (markComplete && quizPassedCurrent) {
        const { error: qe } = await sb.from('quiz_results').insert({
          user_id: user.id,
          day_number: currentDay,
          score: 1,
          answers: [{ day: currentDay, passed: true, question: lesson.quiz.question }]
        });
        if (qe) throw qe;
      }

      await syncAll();
      alert(`Đã lưu & đồng bộ Day ${String(currentDay).padStart(2, '0')} thành công!`);
    } catch (e) {
      setMsg('syncState', 'Đã lưu trên máy (chưa đẩy lên cloud: ' + (e.message || e) + ')');
      alert('Đã lưu an toàn trên thiết bị này!');
    }
  }

  // --- XUẤT & KHÔI PHỤC DỮ LIỆU ---
  function exportBackup() {
    const payload = {
      app: 'QIYUN_V2',
      exportedAt: new Date().toISOString(),
      email: user ? user.email : 'local',
      cloudState,
      v1Backup: parseV1State(localStorage)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `qiyun-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importBackup(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      // Hỗ trợ cả tệp sao lưu của V2 (cloudState) lẫn tệp sao lưu của V1 (completedDays)
      if (data.cloudState && data.cloudState.progress) {
        Object.keys(data.cloudState.progress).forEach((d) => {
          const day = Number(d);
          const cur = cloudState.progress[day];
          if (!cur || (!cur.completed && data.cloudState.progress[d].completed)) {
            cloudState.progress[day] = data.cloudState.progress[d];
          }
        });
        if (data.cloudState.notes) {
          Object.keys(data.cloudState.notes).forEach((d) => {
            if (!cloudState.notes[d] && data.cloudState.notes[d]) cloudState.notes[d] = data.cloudState.notes[d];
          });
        }
        if (Array.isArray(data.cloudState.quizzes) && !cloudState.quizzes.length) {
          cloudState.quizzes = data.cloudState.quizzes;
        }
      } else if (Array.isArray(data.completedDays)) {
        data.completedDays.forEach((d) => {
          cloudState.progress[Number(d)] = { day_number: Number(d), completed: true, score: 1, progress_data: { quizPassed: Boolean(data.quizPassed) } };
        });
        if (data.notes && !cloudState.notes[1]) cloudState.notes[1] = data.notes;
      } else {
        alert('Tệp sao lưu không đúng định dạng QIYUN.');
        return;
      }

      saveLocalCache();
      renderOverviewAndStats();
      renderLesson();
      if (user && sb) await syncAll();
      alert('Đã khôi phục dữ liệu từ tệp sao lưu thành công!');
    } catch (e) {
      alert('Lỗi đọc tệp sao lưu: ' + (e.message || e));
    }
  }

  function populateDaySelector() {
    const sel = $('daySelect');
    sel.innerHTML = Array.from({ length: 365 }, (_, i) => {
      const d = i + 1;
      return `<option value="${d}">Day ${String(d).padStart(2, '0')} (${window.QIYUN_CURRICULUM.formatDateForDay(d)})</option>`;
    }).join('');
  }

  async function init() {
    populateDaySelector();
    document.querySelectorAll('nav button').forEach((b) => {
      b.addEventListener('click', () => switchTab(b.dataset.tab));
    });
    $('openSyncTabBtn').addEventListener('click', () => switchTab('progress'));

    $('daySelect').addEventListener('change', (e) => {
      currentDay = Number(e.target.value);
      renderLesson();
    });
    $('prevDayBtn').addEventListener('click', () => {
      if (currentDay > 1) { currentDay--; renderLesson(); }
    });
    $('nextDayBtn').addEventListener('click', () => {
      if (currentDay < 365) { currentDay++; renderLesson(); }
    });
    $('stageFilter').addEventListener('change', () => renderRoadmapGrid(getCompletedDaysList()));

    $('recordBtn').addEventListener('click', startRecording);
    $('stopRecordBtn').addEventListener('click', stopRecording);
    $('speechBtn').addEventListener('click', startSpeechRecognition);

    $('gradeBtn').addEventListener('click', () => {
      const lesson = window.QIYUN_CURRICULUM.getLesson(currentDay);
      const picked = document.querySelector('input[name="quiz"]:checked')?.value;
      const fb = $('quizFeedback');
      fb.classList.remove('hidden');
      if (!picked) {
        fb.textContent = 'Hãy chọn một đáp án trước nhé.';
        return;
      }
      quizPassedCurrent = picked === lesson.quiz.answer;
      fb.textContent = quizPassedCurrent
        ? lesson.quiz.explain
        : `Chưa đúng. Gợi ý: ${lesson.quiz.explain}`;
    });

    $('saveNotesBtn').addEventListener('click', () => saveCurrentDay(false));
    $('finishDayBtn').addEventListener('click', () => saveCurrentDay(true));
    $('syncBtn').addEventListener('click', () => syncAll());
    $('exportBtn').addEventListener('click', exportBackup);
    $('importFile').addEventListener('change', (e) => importBackup(e.target.files[0]));

    // Hiển thị ứng dụng ngay lập tức bằng dữ liệu cục bộ (gồm cả V1 nếu có)
    cloudState = loadLocalCache();
    updateAuthBannerUI();
    renderOverviewAndStats();
    renderLesson();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Khởi tạo Supabase cho tính năng đồng bộ tùy chọn
    const cfg = window.QIYUN_CONFIG || {};
    if (!window.supabase || !cfg.supabaseUrl || !cfg.supabasePublishableKey || cfg.supabasePublishableKey.includes('PASTE_')) {
      return;
    }

    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabasePublishableKey);

    $('signupBtn').onclick = async () => {
      const email = $('email').value.trim();
      const password = $('password').value;
      if (!email || password.length < 6) {
        setMsg('authMsg', 'Vui lòng nhập email hợp lệ và mật khẩu tối thiểu 6 ký tự.');
        return;
      }
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: location.href.split('#')[0] }
      });
      setMsg('authMsg', error ? error.message : 'Đã đăng ký! Nếu chưa bật tự xác nhận, hãy kiểm tra email rồi đăng nhập.');
    };

    $('loginBtn').onclick = async () => {
      const email = $('email').value.trim();
      const password = $('password').value;
      if (!email || !password) {
        setMsg('authMsg', 'Vui lòng nhập đầy đủ email và mật khẩu.');
        return;
      }
      setMsg('authMsg', 'Đang đăng nhập...');
      const { error } = await sb.auth.signInWithPassword({ email, password });
      setMsg('authMsg', error ? error.message : 'Đăng nhập đồng bộ thành công!');
    };

    $('resetBtn').onclick = async () => {
      const email = $('email').value.trim();
      if (!email) {
        setMsg('authMsg', 'Hãy nhập email của bạn trước khi bấm đặt lại mật khẩu.');
        return;
      }
      const { error } = await sb.auth.resetPasswordForEmail(email, {
        redirectTo: location.href.split('#')[0]
      });
      setMsg('authMsg', error ? error.message : 'Đã gửi email đặt lại mật khẩu (nếu không bị giới hạn gửi mail).');
    };

    $('updatePassBtn').onclick = async () => {
      const newPassword = $('newPassword').value;
      if (newPassword.length < 6) {
        setMsg('recoveryMsg', 'Mật khẩu mới cần tối thiểu 6 ký tự.');
        return;
      }
      const { error } = await sb.auth.updateUser({ password: newPassword });
      if (error) {
        setMsg('recoveryMsg', 'Lỗi cập nhật: ' + error.message);
      } else {
        setMsg('recoveryMsg', 'Đổi mật khẩu thành công!');
        $('recoveryCard').classList.add('hidden');
        $('app').classList.remove('hidden');
      }
    };

    $('logoutBtn').onclick = async () => {
      await sb.auth.signOut();
    };

    sb.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        $('app').classList.add('hidden');
        $('recoveryCard').classList.remove('hidden');
        return;
      }
      if (session && session.user) {
        user = session.user;
        updateAuthBannerUI();
        cloudState = loadLocalCache();
        await syncAll();
      } else {
        user = null;
        updateAuthBannerUI();
        cloudState = loadLocalCache();
        renderOverviewAndStats();
        renderLesson();
      }
    });

    const { data: { session } } = await sb.auth.getSession();
    if (session && session.user) {
      user = session.user;
      updateAuthBannerUI();
      await syncAll();
    }
  }

  init();
})(typeof window !== 'undefined' ? window : globalThis);
