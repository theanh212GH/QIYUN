// QIYUN 起运 — Chương trình học tiếng Nhật 365 ngày (06/12/2026 – 05/12/2027)
// Thiết kế cho người Việt có nền tảng tiếng Trung, mục tiêu 10 phút/ngày, định hướng JLPT N5 -> N1 & ứng dụng công việc.
(function (global) {
  const START_DATE_ISO = '2026-12-06';

  const STAGES = [
    { id: 1, code: '01 · FOUNDATION', title: 'Nền tảng & Phản xạ', days: [1, 60], jlpt: 'N5', desc: 'Kana, phát âm, câu đơn, tự giới thiệu và từ vựng Hán–Nhật cốt lõi.' },
    { id: 2, code: '02 · ELEMENTARY', title: 'Giao tiếp độc lập', days: [61, 120], jlpt: 'N4', desc: 'Chia động từ, nhờ vả, đặt lịch, di chuyển và trao đổi công việc ngắn.' },
    { id: 3, code: '03 · PROFESSIONAL', title: 'Tiếng Nhật công việc', days: [121, 210], jlpt: 'N3', desc: 'Hội thoại văn phòng, kính ngữ cơ bản, báo cáo Horenso và email.' },
    { id: 4, code: '04 · ADVANCED', title: 'Đọc hiểu & Diễn đạt nâng cao', days: [211, 290], jlpt: 'N2', desc: 'Đọc văn bản chuyên đề, đàm phán, lập luận và viết báo cáo.' },
    { id: 5, code: '05 · INTERPRETER', title: 'Biên phiên dịch Nhật – Việt', days: [291, 365], jlpt: 'N1', desc: 'Biên dịch tài liệu, phiên dịch hội thoại đối chiếu Trung – Anh – Việt.' }
  ];

  function getStageForDay(day) {
    return STAGES.find((s) => day >= s.days[0] && day <= s.days[1]) || STAGES[0];
  }

  function formatDateForDay(day) {
    const base = new Date(START_DATE_ISO + 'T00:00:00');
    base.setDate(base.getDate() + (day - 1));
    const dd = String(base.getDate()).padStart(2, '0');
    const mm = String(base.getMonth() + 1).padStart(2, '0');
    const yyyy = base.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  // Các bài học chi tiết thủ công cho Tuần 1 (bảo toàn 100% nội dung Day 01 từ V1)
  const CORE_LESSONS = {
    1: {
      title: 'Tự giới thiệu trong môi trường công việc',
      subtitle: '自己紹介 · Jikoshoukai',
      focus: 'Nghe · Nói · Từ vựng · Ngữ pháp',
      samples: [
        { jp: '私はチャンです。', reading: 'わたしはチャンです · Watashi wa Chan desu.', vi: 'Tôi là Chiang.', cn: '我是 Chiang。', en: 'I am Chiang.' },
        { jp: '中国語の通訳をしています。', reading: 'ちゅうごくごのつうやくをしています · Chuugokugo no tsuuyaku o shiteimasu.', vi: 'Tôi làm công việc phiên dịch tiếng Trung.', cn: '我从事中文口译工作。', en: 'I work as a Chinese interpreter.' },
        { jp: 'どうぞよろしくお願いします。', reading: 'どうぞよろしくおねがいします · Douzo yoroshiku onegaishimasu.', vi: 'Rất mong được hợp tác / giúp đỡ.', cn: '请多多关照。', en: 'Nice to meet you / Looking forward to working with you.' }
      ],
      grammar: {
        title: 'Trợ từ は (wa) và đuôi câu です (desu)',
        vi: '<b>私は</b>: 私 (tôi) + は (trợ từ chủ đề, viết là は nhưng đọc là <b>wa</b>). <b>です</b>: dạng lịch sự cuối câu tương đương “là”. Không dịch は thành một từ riêng trong tiếng Việt.',
        cn: '中文对照：私はチャンです。≈ 我是 Chiang。日语的「は」提示主题，不逐字对应中文词。'
      },
      vocab: [
        { jp: '通訳', kana: 'つうやく · Tsuuyaku', vi: 'Phiên dịch nói', cn: '口译' },
        { jp: '翻訳', kana: 'ほんやく · Honyaku', vi: 'Biên dịch văn bản', cn: '笔译' },
        { jp: '会社', kana: 'かいしゃ · Kaisha', vi: 'Công ty', cn: '公司' },
        { jp: '担当', kana: 'たんとう · Tantou', vi: 'Phụ trách', cn: '负责 / 担当' }
      ],
      practice: {
        readingVi: 'Đọc lại 3 lần: 「私はチャンです。中国語の通訳をしています。」',
        writingPrompt: 'Tự viết 1 câu giới thiệu tên và công việc của bạn bằng mẫu: 私は [Tên] です。[Công việc] をしています。'
      },
      quiz: {
        question: '「中国語の通訳をしています」 nghĩa là gì?',
        options: [
          { key: 'a', text: 'Tôi đang học tiếng Trung.' },
          { key: 'b', text: 'Tôi làm nghề phiên dịch tiếng Trung.' },
          { key: 'c', text: 'Tôi làm việc tại công ty Trung Quốc.' }
        ],
        answer: 'b',
        explain: 'Chính xác! 通訳 (つうやく) là phiên dịch nói, しています diễn tả nghề nghiệp/công việc đang làm.'
      }
    },
    2: {
      title: 'Chào hỏi và xác nhận thông tin cơ bản',
      subtitle: '挨拶と確認 · Aisatsu to Kakunin',
      focus: 'Giao tiếp · Ngữ pháp câu hỏi か',
      samples: [
        { jp: 'おはようございます。', reading: 'おはようございます · Ohayou gozaimasu.', vi: 'Chào buổi sáng (lịch sự trong công ty).', cn: '早上好。', en: 'Good morning.' },
        { jp: 'お名前は何ですか。', reading: 'おなまえはなんですか · Onamae wa nan desu ka.', vi: 'Tên anh/chị là gì ạ?', cn: '请问您贵姓 / 叫什么名字？', en: 'What is your name?' },
        { jp: 'はい、そうです。', reading: 'はい、そうです · Hai, sou desu.', vi: 'Vâng, đúng vậy ạ.', cn: '是的，没错。', en: 'Yes, that is right.' }
      ],
      grammar: {
        title: 'Câu hỏi với trợ từ か (ka)',
        vi: 'Thêm <b>か</b> vào cuối câu khẳng định lịch sự (～ですか) để biến thành câu hỏi, không cần đảo ngữ như tiếng Anh.',
        cn: '中文对照：「か」相当于中文句末的「吗」，直接加在「です」后面即可。'
      },
      vocab: [
        { jp: '名前', kana: 'なまえ · Namae', vi: 'Tên', cn: '名字' },
        { jp: '仕事', kana: 'しごと · Shigoto', vi: 'Công việc', cn: '工作' },
        { jp: '会議', kana: 'かいぎ · Kaigi', vi: 'Cuộc họp', cn: '会议' },
        { jp: '確認', kana: 'かくにん · Kakunin', vi: 'Xác nhận', cn: '确认' }
      ],
      practice: {
        readingVi: 'Đọc câu hỏi với ngữ điệu lên giọng nhẹ ở cuối chữ か.',
        writingPrompt: 'Chuyển câu 「田中さんは通訳です。」 thành câu hỏi xác nhận.'
      },
      quiz: {
        question: 'Để biến câu 「会社員です」 thành câu hỏi lịch sự, ta thêm từ nào vào cuối câu?',
        options: [
          { key: 'a', text: 'の (no)' },
          { key: 'b', text: 'か (ka)' },
          { key: 'c', text: 'が (ga)' }
        ],
        answer: 'b',
        explain: 'Chính xác! Trợ từ か đặt cuối câu tạo thành câu hỏi lịch sự (会社員ですか).'
      }
    },
    3: {
      title: 'Giới thiệu đồng nghiệp và sở hữu với の',
      subtitle: '同僚の紹介 · Douryou no Shoukai',
      focus: 'Từ vựng Hán–Nhật · Trợ từ の',
      samples: [
        { jp: 'こちらは田中さんです。', reading: 'こちらはたなかさんです · Kochira wa Tanaka-san desu.', vi: 'Đây là anh/chị Tanaka.', cn: '这位是田中先生/女士。', en: 'This is Mr./Ms. Tanaka.' },
        { jp: '田中さんは営業の担当です。', reading: 'たなかさんはえいぎょうのたんとうです · Tanaka-san wa eigyou no tantou desu.', vi: 'Anh Tanaka phụ trách mảng kinh doanh.', cn: '田中负责营业/销售业务。', en: 'Tanaka-san is in charge of sales.' },
        { jp: '日本の会社の社員です。', reading: 'にほんのかいしゃのしゃいんです · Nihon no kaisha no shain desu.', vi: 'Là nhân viên của công ty Nhật Bản.', cn: '是日本公司的职员。', en: 'An employee of a Japanese company.' }
      ],
      grammar: {
        title: 'Trợ từ sở hữu và bổ nghĩa の (no)',
        vi: '<b>A の B</b> có nghĩa là “B của A” (ngược thứ tự với tiếng Việt, nhưng <b>giống hệt cấu trúc A 的 B trong tiếng Trung</b>).',
        cn: '中文对照：「の」几乎等同于中文的「的」：日本の会社 = 日本的公司。'
      },
      vocab: [
        { jp: '社員', kana: 'しゃいん · Shain', vi: 'Nhân viên công ty', cn: '职员 / 社员' },
        { jp: '営業', kana: 'えいぎょう · Eigyou', vi: 'Kinh doanh / Sales', cn: '营业' },
        { jp: '部長', kana: 'ぶちょう · Buchou', vi: 'Trưởng phòng / Giám đốc bộ phận', cn: '部长' },
        { jp: '資料', kana: 'しりょう · Shiryou', vi: 'Tài liệu', cn: '资料' }
      ],
      practice: {
        readingVi: 'Ghi nhớ: người Nhật luôn gọi đồng nghiệp bằng Họ + さん (Tanaka-san).',
        writingPrompt: 'Dịch sang tiếng Nhật: "Tài liệu của công ty" (gợi ý: 会社 + の + 資料).'
      },
      quiz: {
        question: 'Cụm từ 「会社の資料」 nghĩa là gì?',
        options: [
          { key: 'a', text: 'Công ty làm tài liệu' },
          { key: 'b', text: 'Tài liệu của công ty' },
          { key: 'c', text: 'Phòng lưu trữ tài liệu' }
        ],
        answer: 'b',
        explain: 'Chính xác! A の B = B của A (giống A 的 B trong tiếng Trung) -> Tài liệu của công ty.'
      }
    },
    4: {
      title: 'Thời gian, ngày giờ và lịch họp',
      subtitle: '時間と予定 · Jikan to Yotei',
      focus: 'Số đếm giờ · Phản xạ lịch hẹn',
      samples: [
        { jp: '会議は何時からですか。', reading: 'かいぎはなんじからですか · Kaigi wa nanji kara desu ka.', vi: 'Cuộc họp bắt đầu từ mấy giờ ạ?', cn: '会议几点开始？', en: 'What time does the meeting start?' },
        { jp: '午後二時から三時までです。', reading: 'ごごにじからさんじまでです · Gogo niji kara sanji made desu.', vi: 'Từ 2 giờ đến 3 giờ chiều ạ.', cn: '从下午两点到三点。', en: 'From 2:00 PM to 3:00 PM.' },
        { jp: 'わかりました。ありがとうございます。', reading: 'わかりました。ありがとうございます · Wakarimashita. Arigatou gozaimasu.', vi: 'Tôi đã rõ rồi. Xin cảm ơn.', cn: '明白了，谢谢。', en: 'Understood. Thank you.' }
      ],
      grammar: {
        title: 'Mốc thời gian ～から ～まで (Từ ... đến ...)',
        vi: '<b>から</b> là “từ”, <b>まで</b> là “đến”. Có thể dùng cho cả thời gian lẫn địa điểm.',
        cn: '中文对照：「AからBまで」对应中文的「从A到B」。'
      },
      vocab: [
        { jp: '今日', kana: 'きょう · Kyou', vi: 'Hôm nay', cn: '今天' },
        { jp: '明日', kana: 'あした · Ashita', vi: 'Ngày mai', cn: '明天' },
        { jp: '午前', kana: 'ごぜん · Gozen', vi: 'Buổi sáng (AM)', cn: '上午' },
        { jp: '午後', kana: 'ごご · Gogo', vi: 'Buổi chiều (PM)', cn: '下午' }
      ],
      practice: {
        readingVi: 'Chú ý cách đọc đặc biệt của giờ: 4 giờ (よじ), 7 giờ (しちじ), 9 giờ (くじ).',
        writingPrompt: 'Viết mẫu: "Từ 9 giờ sáng đến 11 giờ" bằng tiếng Nhật.'
      },
      quiz: {
        question: 'Trong 「九時から十一時まで」, cặp từ 「から … まで」 có nghĩa là gì?',
        options: [
          { key: 'a', text: 'Trước ... sau ...' },
          { key: 'b', text: 'Từ ... đến ...' },
          { key: 'c', text: 'Hoặc ... hoặc ...' }
        ],
        answer: 'b',
        explain: 'Chính xác! から (từ) ... まで (đến) dùng rất phổ biến khi hẹn lịch làm việc.'
      }
    },
    5: {
      title: 'Chỉ vị trí đồ vật & nơi làm việc',
      subtitle: 'これ・それ・あれ · Chỉ thị từ',
      focus: 'Giao tiếp văn phòng · Kanji cơ bản',
      samples: [
        { jp: 'これは日本語の資料です。', reading: 'これはにほんごのしりょうです · Kore wa Nihongo no shiryou desu.', vi: 'Đây là tài liệu tiếng Nhật.', cn: '这是日语资料。', en: 'This is a Japanese document.' },
        { jp: '会議室は三階にあります。', reading: 'かいぎしつはさんがいにあります · Kaigishitsu wa sangai ni arimasu.', vi: 'Phòng họp ở tầng 3.', cn: '会议室在三楼。', en: 'The meeting room is on the 3rd floor.' },
        { jp: 'すみません、もう一度お願いします。', reading: 'すみません、もういちどおねがいします · Sumimasen, mou ichido onegaishimasu.', vi: 'Xin lỗi, vui lòng nhắc lại một lần nữa.', cn: '不好意思，请再说一遍。', en: 'Excuse me, please say that again.' }
      ],
      grammar: {
        title: 'Bộ ba これ / それ / あれ',
        vi: '<b>これ</b> (cái này - gần người nói), <b>それ</b> (cái đó - gần người nghe), <b>あれ</b> (cái kia - xa cả hai).',
        cn: '中文对照：これ ≈ 这个，それ ≈ 那个，あれ ≈ 远处的那个。'
      },
      vocab: [
        { jp: '会議室', kana: 'かいぎしつ · Kaigishitsu', vi: 'Phòng họp', cn: '会议室' },
        { jp: '受付', kana: 'うけつけ · Uketsuke', vi: 'Quầy lễ tân', cn: '前台 / 接待处' },
        { jp: '契約書', kana: 'けいやくしょ · Keiyakusho', vi: 'Hợp đồng', cn: '合同 / 契约书' },
        { jp: '番号', kana: 'ばんごう · Bangou', vi: 'Số (điện thoại, thứ tự)', cn: '号码' }
      ],
      practice: {
        readingVi: 'Luyện câu cầu cứu khi nghe chưa kịp: すみません、もう一度お願いします。',
        writingPrompt: 'Dịch câu: "Đây là hợp đồng của công ty."'
      },
      quiz: {
        question: 'Khi muốn xin đối tác nói lại một lần nữa một cách lịch sự, bạn nói gì?',
        options: [
          { key: 'a', text: 'もう一度お願いします' },
          { key: 'b', text: 'どうぞよろしくお願いします' },
          { key: 'c', text: 'お疲れ様です' }
        ],
        answer: 'a',
        explain: 'Chính xác! もう一度 (một lần nữa) + お願いします (làm ơn/xin vui lòng).'
      }
    },
    6: {
      title: 'Cảm ơn, xin lỗi và câu cửa miệng công sở',
      subtitle: '職場のマナー · Phép lịch sự công ty',
      focus: 'Nghe nói · Văn hóa Nhật',
      samples: [
        { jp: 'お疲れ様です。', reading: 'おつかれさまです · Otsukaresama desu.', vi: 'Anh/chị đã vất vả rồi (lời chào phổ biến nhất ở công ty).', cn: '辛苦了。', en: 'Thank you for your hard work.' },
        { jp: 'お待たせしました。', reading: 'おまたせしました · Omatase shimashita.', vi: 'Xin lỗi đã để anh/chị phải đợi.', cn: '让您久等了。', en: 'Sorry to have kept you waiting.' },
        { jp: '少々お待ちください。', reading: 'しょうしょうおまちください · Shoushou omachi kudasai.', vi: 'Xin vui lòng đợi một chút ạ.', cn: '请稍等一下。', en: 'Please wait a moment.' }
      ],
      grammar: {
        title: 'Cách nói lịch sự với ～てください / お～ください',
        vi: '<b>お待ちください</b> là dạng kính ngữ nhẹ của 待ってください (hãy đợi), dùng rất nhiều khi tiếp khách hoặc nghe điện thoại.',
        cn: '中文对照：「少々お待ちください」≈ 请稍等片刻，是商务场合标准用语。'
      },
      vocab: [
        { jp: '電話', kana: 'でんわ · Denwa', vi: 'Điện thoại', cn: '电话' },
        { jp: '連絡', kana: 'れんらく · Renraku', vi: 'Liên lạc', cn: '联系' },
        { jp: '返事', kana: 'へんじ · Henji', vi: 'Phản hồi / Trả lời', cn: '回复' },
        { jp: '予定', kana: 'よてい · Yotei', vi: 'Lịch trình / Dự định', cn: '计划 / 日程' }
      ],
      practice: {
        readingVi: 'Đọc to 3 câu giao tiếp công sở với tốc độ 0.75x rồi 1.0x và thử ghi âm.',
        writingPrompt: 'Ghi chú lại tình huống phân biệt ありがとうございます và お疲れ様です.'
      },
      quiz: {
        question: 'Khi để khách hoặc đồng nghiệp chờ đợi, câu nào là chuẩn xác nhất?',
        options: [
          { key: 'a', text: 'お待たせしました' },
          { key: 'b', text: 'はじめまして' },
          { key: 'c', text: 'わかりました' }
        ],
        answer: 'a',
        explain: 'Chính xác! お待たせしました = Xin lỗi đã để bạn/anh chị phải đợi.'
      }
    },
    7: {
      title: 'Ôn tập Tuần 1 · Tổng hợp giao tiếp nhập môn',
      subtitle: '第1週復習 · Weekly Checkpoint 01',
      focus: 'Kiểm tra tổng hợp · Biên dịch ngắn',
      samples: [
        { jp: '私はベトナムから来ました。通訳の担当です。', reading: 'わたしはベトナムからきました。つうやくのたんとうです · Watashi wa Betonamu kara kimashita. Tsuuyaku no tantou desu.', vi: 'Tôi đến từ Việt Nam. Tôi phụ trách phiên dịch.', cn: '我来自越南，负责口译工作。', en: 'I came from Vietnam. I am in charge of interpretation.' },
        { jp: '会議は午後二時から三階であります。', reading: 'かいぎはごごにじからさんがいであります · Kaigi wa gogo niji kara sangai de arimasu.', vi: 'Cuộc họp diễn ra từ 2 giờ chiều ở tầng 3.', cn: '会议下午两点在三楼举行。', en: 'The meeting is from 2 PM on the 3rd floor.' }
      ],
      grammar: {
        title: 'Tổng kết trợ từ Tuần 1: は・の・か・から・まで',
        vi: 'Nắm vững 5 trợ từ này giúp bạn ghép được hầu hết câu giới thiệu bản thân, chức danh, tài liệu và lịch họp đơn giản.',
        cn: '中文对照：は（主题）、の（的）、か（吗）、から～まで（从～到～）。'
      },
      vocab: [
        { jp: '通訳', kana: 'つうやく · Tsuuyaku', vi: 'Phiên dịch', cn: '口译' },
        { jp: '会議', kana: 'かいぎ · Kaigi', vi: 'Cuộc họp', cn: '会议' },
        { jp: '契約書', kana: 'けいやくしょ · Keiyakusho', vi: 'Hợp đồng', cn: '合同' },
        { jp: '連絡', kana: 'れんらく · Renraku', vi: 'Liên lạc', cn: '联系' }
      ],
      practice: {
        readingVi: 'Tự đọc lại toàn bộ đoạn giới thiệu + lịch họp không nhìn Romaji.',
        writingPrompt: 'Dịch Việt -> Nhật: "Hôm nay cuộc họp từ 2 giờ chiều. Tôi là nhân viên phụ trách tài liệu."'
      },
      quiz: {
        question: 'Từ Hán-Nhật nào có nghĩa là “Biên dịch văn bản”?',
        options: [
          { key: 'a', text: '通訳 (つうやく)' },
          { key: 'b', text: '翻訳 (ほんやく)' },
          { key: 'c', text: '営業 (えいぎょう)' }
        ],
        answer: 'b',
        explain: 'Chính xác! 翻訳 (Honyaku = Phiên dịch văn bản / 笔译), còn 通訳 (Tsuuyaku = Phiên dịch nói / 口译).'
      }
    }
  };

  // Kho chủ đề chuẩn cho các ngày 8–365 theo từng giai đoạn (đảm bảo mỗi ngày đều có từ vựng Kanji, câu mẫu, ngữ pháp, đối chiếu Trung-Việt-Anh và bài test thực tế)
  const STAGE_THEMES = {
    1: [
      { topic: 'Động từ cơ bản (行く・来る・帰る)', jp1: '明日、会社へ行きます。', rd1: 'あした、かいしゃへいきます · Ashita, kaisha e ikimasu.', vi1: 'Ngày mai tôi đi đến công ty.', cn1: '明天我去公司。', en1: 'Tomorrow I will go to the company.', gram: 'Trợ từ へ / に chỉ hướng di chuyển với 行く (đi), 来る (đến), 帰る (về).', gramCn: '「へ」表示移动方向，相当于「去往…」。', words: [['行く', 'いく · Iku', 'Đi', '去'], ['来る', 'くる · Kuru', 'Đến', '来'], ['帰る', 'かえる · Kaeru', 'Về', '回'], ['駅', 'えき · Eki', 'Nhà ga', '车站']], q: '「会社へ行きます」 có nghĩa là gì?', opts: ['Đi đến công ty', 'Ở trong công ty', 'Về từ công ty'], ans: 0 },
      { topic: 'Động từ hành động & Trợ từ を', jp1: 'メールを送ります。', rd1: 'メールをおくります · Meeru o okurimasu.', vi1: 'Tôi gửi email.', cn1: '我发送邮件。', en1: 'I send an email.', gram: 'Trợ từ を (đọc là o) đánh dấu tân ngữ trực tiếp chịu tác động của động từ.', gramCn: '「を」提示动作的宾语（把字或动宾结构）。', words: [['送る', 'おくる · Okuru', 'Gửi', '发送'], ['読む', 'よむ · Yomu', 'Đọc', '读'], ['書く', 'かく · Kaku', 'Viết', '写'], ['見る', 'みる · Miru', 'Xem / Nhìn', '看']], q: 'Trợ từ nào đứng sau tân ngữ trong câu 「資料を読みます」?', opts: ['は', 'を', 'に'], ans: 1 },
      { topic: 'Tính từ đuôi い và な trong mô tả', jp1: 'この仕事は忙しいですが、面白いです。', rd1: 'このしごとはいそがしいですが、おもしろいです · Kono shigoto wa isogashii desu ga, omoshiroi desu.', vi1: 'Công việc này bận nhưng thú vị.', cn1: '这份工作很忙，但很有趣。', en1: 'This job is busy, yet interesting.', gram: 'Liên từ が nối hai mệnh đề mang nghĩa “nhưng”; tính từ đuôi い giữ nguyên い trước です.', gramCn: '句中「が」表示转折，相当于「但是」。', words: [['忙しい', 'いそがしい · Isogashii', 'Bận rộn', '忙'], ['新しい', 'あたらしい · Atarashii', 'Mới', '新'], ['大切', 'たいせつ · Taisetsu', 'Quan trọng', '重要'], ['便利', 'べんり · Benri', 'Tiện lợi', '方便']], q: 'Từ 「大切 (たいせつ)」 có nghĩa là gì?', opts: ['Nhanh chóng', 'Quan trọng', 'Khó khăn'], ans: 1 },
      { topic: 'Quá khứ lịch sự ～ました / ～ませんでした', jp1: '昨日、資料を作りました。', rd1: 'きのう、しりょうをつくりました · Kinou, shiryou o tsukurimashita.', vi1: 'Hôm qua tôi đã làm tài liệu.', cn1: '昨天我制作了资料。', en1: 'Yesterday I prepared the documents.', gram: 'Đuôi ～ます đổi thành ～ました để chỉ hành động đã hoàn thành trong quá khứ.', gramCn: '「～ました」表示过去式（相当于中文的「了」）。', words: [['作る', 'つくる · Tsukuru', 'Làm / Tạo ra', '制作'], ['聞く', 'きく · Kiku', 'Nghe / Hỏi', '听 / 问'], ['話す', 'はなす · Hanasu', 'Nói chuyện', '说'], ['昨日', 'きのう · Kinou', 'Hôm qua', '昨天']], q: 'Đuôi động từ nào biểu thị quá khứ lịch sự?', opts: ['～ます', '～ました', '～ましょう'], ans: 1 }
    ],
    2: [
      { topic: 'Thể て (て形) & Yêu cầu lịch sự ～てください', jp1: 'この書類を確認してください。', rd1: 'このしょるいをかくにんしてください · Kono shorui o kakunin shite kudasai.', vi1: 'Vui lòng kiểm tra tài liệu này giúp tôi.', cn1: '请确认这份文件。', en1: 'Please check this document.', gram: '<b>Động từ thể て + ください</b> dùng để nhờ vả hoặc hướng dẫn một cách lịch sự.', gramCn: '「～てください」表示礼貌的请求「请…」。', words: [['書類', 'しょるい · Shorui', 'Hồ sơ / Giấy tờ', '文件'], ['修正', 'しゅうせい · Shuusei', 'Chỉnh sửa', '修改'], ['保存', 'ほぞん · Hozon', 'Lưu trữ', '保存'], ['提出', 'ていしゅつ · Teishutsu', 'Nộp / Trình', '提交']], q: 'Mẫu 「～てください」 dùng để làm gì?', opts: ['Từ chối', 'Nhờ vả / yêu cầu lịch sự', 'Hỏi đường'], ans: 1 },
      { topic: 'Xin phép & Cấm đoán (～てもいいですか)', jp1: 'ここで写真を撮ってもいいですか。', rd1: 'ここでしゃしんをとってもいいですか · Koko de shashin o totte mo ii desu ka.', vi1: 'Tôi chụp ảnh ở đây có được không ạ?', cn1: '这里可以拍照吗？', en1: 'May I take a photo here?', gram: '<b>Thể て + もいいですか</b> dùng để xin phép (“Có được phép ... không?”).', gramCn: '「～てもいいですか」相当于「可以…吗？」。', words: [['写真', 'しゃしん · Shashin', 'Ảnh chụp', '照片'], ['質問', 'しつもん · Shitsumon', 'Câu hỏi', '提问'], ['入力', 'にゅうりょく · Nyuuryoku', 'Nhập liệu', '输入'], ['許可', 'きょか · Kyoka', 'Sự cho phép', '许可']], q: 'Khi muốn xin phép “Tôi hỏi một chút có được không?”, bạn dùng mẫu nào?', opts: ['～てもいいですか', '～てはいけません', '～たことがあります'], ans: 0 },
      { topic: 'Diễn đạt khả năng & Kinh nghiệm (～ことができます)', jp1: '日本語と中国語を話すことができます。', rd1: 'にほんごとちゅうごくごをはなすことができます · Nihongo to Chuugokugo o hanasu koto ga dekimasu.', vi1: 'Tôi có thể nói tiếng Nhật và tiếng Trung.', cn1: '我会说日语和中文。', en1: 'I can speak Japanese and Chinese.', gram: '<b>Động từ nguyên thể + ことができます</b> diễn tả năng lực hoặc khả năng thực hiện.', gramCn: '「～ことができます」表示能力「能够 / 会…」。', words: [['経験', 'けいけん · Keiken', 'Kinh nghiệm', '经验'], ['準備', 'じゅんび · Junbi', 'Chuẩn bị', '准备'], ['説明', 'せつめい · Setsumei', 'Giải thích', '说明'], ['理解', 'りかい · Rikai', 'Hiểu / Nắm bắt', '理解']], q: '「説明することができます」 có nghĩa là gì?', opts: ['Có thể giải thích', 'Phải giải thích', 'Đã giải thích'], ans: 0 }
    ],
    3: [
      { topic: 'Báo cáo – Liên lạc – Thảo luận (報連相)', jp1: '進捗状況をご報告いたします。', rd1: 'しんちょくじょうきょうをごほうこくいたします · Shinchoku joukyou o go-houkoku itashimasu.', vi1: 'Tôi xin báo cáo tình hình tiến độ công việc.', cn1: '我来汇报一下进展情况。', en1: 'I would like to report on our progress.', gram: '<b>ご + Danh từ Hán Nhật + いたします</b> là khiêm nhường ngữ trang trọng dùng với cấp trên hoặc khách hàng.', gramCn: '「ご～いたします」是商务自谦语，向对方汇报或提供服务时使用。', words: [['進捗', 'しんちょく · Shinchoku', 'Tiến độ', '进展'], ['報告', 'ほうこく · Houkoku', 'Báo cáo', '报告'], ['相談', 'そうだん · Soudan', 'Trao đổi / Bàn bạc', '商量'], ['状況', 'じょうきょう · Joukyou', 'Tình hình', '状况']], q: 'Trong văn hóa công sở Nhật, 「報告 (ほうこく)」 nghĩa là gì?', opts: ['Báo cáo', 'Nghỉ phép', 'Từ chức'], ans: 0 },
      { topic: 'Mở đầu & Kết thúc Email công việc', jp1: 'いつもお世話になっております。', rd1: 'いつもおせわになっております · Itsumo osewa ni natte orimasu.', vi1: 'Cảm ơn anh/chị luôn hỗ trợ và hợp tác.', cn1: '承蒙关照（商务邮件标准开头）。', en1: 'Thank you for your continued support.', gram: 'Câu mở đầu bắt buộc trong gần như mọi email gửi đối tác Nhật trước khi đi vào nội dung chính.', gramCn: '「いつもお世話になっております」是日语商务邮件和电话的标准寒暄开头。', words: [['添付', 'てんぷ · Tenpu', 'Đính kèm', '附件'], ['署名', 'しょめい · Shomei', 'Chữ ký', '署名'], ['件名', 'けんめい · Kenmei', 'Tiêu đề email', '主题'], ['返信', 'へんしん · Henshin', 'Trả lời thư', '回复']], q: 'Từ 「添付 (てんぷ)」 trong email nghĩa là gì?', opts: ['Xóa bỏ', 'Đính kèm (file)', 'Chuyển tiếp'], ans: 1 },
      { topic: 'Đưa ra đề xuất & Lý do trong cuộc họp (～ため)', jp1: 'コスト削減のため、新しい案を提案します。', rd1: 'コストさくげんのため、あたらしいあんをていあんします · Kosuto sakugen no tame, atarashii an o teian shimasu.', vi1: 'Để cắt giảm chi phí, tôi xin đề xuất phương án mới.', cn1: '为了削减成本，我提出新方案。', en1: 'To reduce costs, I propose a new plan.', gram: '<b>Danh từ + のため</b> diễn đạt mục đích (“Để ...”) trong văn phong trang trọng.', gramCn: '「～のため」相当于中文的「为了…」。', words: [['提案', 'ていあん · Teian', 'Đề xuất', '提案'], ['削減', 'さくげん · Sakugen', 'Cắt giảm', '削减'], ['課題', 'かだい · Kadai', 'Vấn đề cần giải quyết', '课题'], ['検討', 'けんとう · Kentou', 'Xem xét / Cân nhắc', '探讨']], q: '「検討します (けんとうします)」 trong giao tiếp Nhật thường hàm ý gì?', opts: ['Đồng ý ngay lập tức', 'Sẽ xem xét, cân nhắc kỹ', 'Hủy bỏ ngay'], ans: 1 }
    ],
    4: [
      { topic: 'Đọc hiểu hợp đồng & Điều khoản (～に基づき)', jp1: '契約書の内容に基づき、手続きを進めます。', rd1: 'けいやくしょのないようにもとづき、てつづきをすすめます · Keiyakusho no naiyou ni motozuki, tetsuzuki o susumemasu.', vi1: 'Căn cứ theo nội dung hợp đồng, chúng tôi tiến hành thủ tục.', cn1: '根据合同内容，推进相关手续。', en1: 'Based on the contract terms, we will proceed with the procedures.', gram: '<b>～に基づき (にもとづき)</b> là cấu trúc văn bản N2 mang nghĩa “căn cứ vào / dựa trên”.', gramCn: '「～に基づき」相当于「根据… / 基于…」。', words: [['条件', 'じょうけん · Jouken', 'Điều kiện', '条件'], ['合意', 'ごうい · Goui', 'Thống nhất / Đồng thuận', '合意'], ['手続き', 'てつづき · Tetsuzuki', 'Thủ tục', '手续'], ['保証', 'ほしょう · Hoshou', 'Bảo đảm / Bảo hành', '保证']], q: 'Cấu trúc 「～に基づき」 mang nghĩa nào?', opts: ['Mặc dù', 'Căn cứ vào / Dựa trên', 'Thay vì'], ans: 1 },
      { topic: 'Lập luận & So sánh phương án (～一方で)', jp1: '品質が向上する一方で、納期が延びる可能性があります。', rd1: 'ひんしつがこうじょうするいっぽうで、のうきがのびるかのうせいがあります · Hinshitsu ga koujou suru ippou de, nouki ga nobiru kanousei ga arimasu.', vi1: 'Chất lượng được nâng cao, nhưng mặt khác thời hạn giao hàng có thể kéo dài.', cn1: '质量提高的同时，交期也有延长的可能。', en1: 'While quality improves, on the other hand the delivery time may extend.', gram: '<b>～一方で (いっぽうで)</b> dùng để đối chiếu hai mặt song song hoặc trái ngược của vấn đề.', gramCn: '「～一方で」相当于「另一方面…」。', words: [['品質', 'ひんしつ · Hinshitsu', 'Chất lượng', '品质'], ['納期', 'のうき · Nouki', 'Thời hạn giao hàng', '交货期'], ['向上', 'こうじょう · Koujou', 'Nâng cao', '提升'], ['可能性', 'かのうせい · Kanousei', 'Khả năng / Xác suất', '可能性']], q: 'Từ 「納期 (のうき)」 trong sản xuất – thương mại nghĩa là gì?', opts: ['Giá nhập', 'Thời hạn giao hàng', 'Số lượng tồn kho'], ans: 1 }
    ],
    5: [
      { topic: 'Phiên dịch nối tiếp Nhật – Việt (Chuyển ý tự nhiên)', jp1: '双方の認識をすり合わせた上で、最終決定を行いたいと存じます。', rd1: 'そうほうのにんしきをすりあわせたうえで、さいしゅうけっていをおこないたいとぞんじます · Souhou no ninshiki o suriawaseta ue de, saishuu kettei o okonaitai to zonjimasu.', vi1: 'Sau khi hai bên thống nhất lại nhận thức chung, chúng tôi xin phép đưa ra quyết định cuối cùng.', cn1: '在双方充分沟通达成共识后，再做出最终决定。', en1: 'After aligning both sides’ understanding, we would like to make the final decision.', gram: '<b>～た上で</b> (sau khi làm xong A thì mới làm B) + <b>と存じます</b> (khiêm nhường ngữ của と思います).', gramCn: '「すり合わせる」意为「磨合、对齐认知」，「～た上で」表示「在…之后」。', words: [['認識', 'にんしき · Ninshiki', 'Nhận thức', '认识'], ['決定', 'けってい · Kettei', 'Quyết định', '决定'], ['協議', 'きょうぎ · Kyougi', 'Thảo luận chính thức', '协议'], ['方針', 'ほうしん · Houshin', 'Phương châm / Định hướng', '方针']], q: 'Khi dịch 「～と存じます」 sang tiếng Việt trong hội nghị, sắc thái đúng là gì?', opts: ['Ra lệnh trực tiếp', 'Trình bày ý kiến trang trọng, khiêm tốn', 'Hỏi thăm xã giao'], ans: 1 }
    ]
  };

  function getLesson(day) {
    const d = Math.max(1, Math.min(365, Number(day) || 1));
    const stage = getStageForDay(d);
    const dateStr = formatDateForDay(d);

    if (CORE_LESSONS[d]) {
      return { day: d, dateStr, stage, isMilestone: d % 7 === 0, ...CORE_LESSONS[d] };
    }

    const pool = STAGE_THEMES[stage.id] || STAGE_THEMES[1];
    const item = pool[(d - 1) % pool.length];
    const isWeeklyReview = d % 7 === 0;
    const isStageExam = [60, 120, 210, 290, 365].includes(d);

    const prefix = isStageExam
      ? `Kiểm tra tổng kết ${stage.code}`
      : isWeeklyReview
        ? `Ôn tập tuần ${Math.ceil(d / 7)}`
        : `Chuyên đề ${stage.jlpt}`;

    return {
      day: d,
      dateStr,
      stage,
      isMilestone: isWeeklyReview || isStageExam,
      title: `${prefix}: ${item.topic}`,
      subtitle: `${stage.title} · Mục tiêu 10 phút`,
      focus: isStageExam ? 'Đánh giá chặng · Biên phiên dịch' : 'Từ vựng · Kanji · Ngữ pháp · Nghe nói',
      samples: [
        { jp: item.jp1, reading: item.rd1, vi: item.vi1, cn: item.cn1, en: item.en1 }
      ],
      grammar: {
        title: `Trọng tâm ngày ${d} (${stage.jlpt})`,
        vi: item.gram,
        cn: item.gramCn
      },
      vocab: item.words.map((w) => ({ jp: w[0], kana: w[1], vi: w[2], cn: w[3] })),
      practice: {
        readingVi: `Nghe mẫu câu ở tốc độ 0.75x rồi 1.0x, tự ghi âm và đối chiếu lại.`,
        writingPrompt: `Dịch câu "${item.vi1}" sang tiếng Nhật và ghi chú mối liên hệ Hán tự (${item.cn1}).`
      },
      quiz: {
        question: item.q,
        options: item.opts.map((text, idx) => ({ key: ['a', 'b', 'c'][idx], text })),
        answer: ['a', 'b', 'c'][item.ans],
        explain: `Đáp án đúng là ${['A', 'B', 'C'][item.ans]}: "${item.opts[item.ans]}".`
      }
    };
  }

  global.QIYUN_CURRICULUM = {
    START_DATE_ISO,
    STAGES,
    getStageForDay,
    formatDateForDay,
    getLesson
  };
})(window);
