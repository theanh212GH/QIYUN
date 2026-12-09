QIYUN 起运 — HƯỚNG DẪN CÀI ĐẶT & TRIỂN KHAI V2 (AN TOÀN DỮ LIỆU V1)

BƯỚC 1: SAO LƯU DỮ LIỆU V1 TRÊN MÁY TÍNH (BẮT BUỘC LÀM TRƯỚC)
1. Mở trang web V1 đang chạy trên máy tính: https://theanh212GH.github.io/QIYUN/
2. Vào tab "Tiến độ" -> bấm "Xuất dữ liệu học tập" để tải tệp qiyun-learning-progress.json về máy.
3. Không xóa lịch sử duyệt web hoặc dữ liệu trình duyệt trên máy tính.
4. Trên GitHub (repo QIYUN), giữ lại bản sao lưu các tệp V1 cũ vào một thư mục trên máy tính trước khi thay bằng V2.

BƯỚC 2: ĐIỀN SUPABASE PUBLISHABLE KEY VÀO config.js
1. Giải nén gói QIYUN_PWA_V2_COMPLETE.zip.
2. Mở tệp config.js bằng Notepad.
3. Thay dòng "PASTE_YOUR_SB_PUBLISHABLE_KEY_HERE" bằng Supabase Publishable Key (dạng sb_publishable_...) của dự án qmsyshlbskkuxexkqpjv.
4. Tuyệt đối KHÔNG dán Secret Key, service_role key hoặc Database Password vào config.js.
5. Lưu tệp config.js.

BƯỚC 3: ĐƯA LÊN GITHUB PAGES (GIỮ NGUYÊN URL CŨ)
1. Tải toàn bộ 7 tệp trong thư mục gốc của gói V2 (index.html, app.js, curriculum.js, config.js, manifest.webmanifest, sw.js, icon.svg) lên thư mục gốc (root) của repository theanh212GH/QIYUN, nhánh main.
2. Đợi 1–2 phút để GitHub Pages cập nhật tại https://theanh212GH.github.io/QIYUN/.

BƯỚC 4: ĐĂNG KÝ & CHUYỂN DỮ LIỆU V1 (ƯU TIÊN LÀM TRÊN MÁY TÍNH TRƯỚC)
1. Mở https://theanh212GH.github.io/QIYUN/ trên trình duyệt máy tính (nơi đang có dữ liệu Day 1 của V1). Nếu chưa thấy giao diện V2 mới, nhấn Ctrl + F5 để tải lại.
2. Đăng ký tài khoản bằng email và mật khẩu -> mở hộp thư xác nhận email -> quay lại đăng nhập.
3. Ngay khi đăng nhập thành công trên máy tính, hệ thống tự động chuyển dữ liệu Day 1 và ghi chú từ V1 lên Supabase và hiển thị thông báo xác nhận.
4. Sau đó mới mở https://theanh212GH.github.io/QIYUN/ trên iPhone Safari, đăng nhập cùng email để nhận dữ liệu đã đồng bộ.

LƯU Ý VỀ ÂM THANH TRÊN IPHONE SAFARI
- Phát âm mẫu (0.75x, 1.0x, 1.25x) và Ghi âm/Nghe lại hoạt động bình thường (nhớ bật âm lượng và cho phép quyền Micro khi iPhone hỏi).
- Nhận diện giọng nói (SpeechRecognition) phụ thuộc trình duyệt; iPhone Safari có thể chưa hỗ trợ đầy đủ, khi đó ứng dụng sẽ hiển thị thông báo rõ và bạn vẫn luyện nói bằng Ghi âm + Nghe lại.
