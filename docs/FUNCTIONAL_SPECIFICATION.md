# FUNCTIONAL_SPECIFICATION — TypeMind AI

## Tóm tắt

TypeMind AI là website luyện gõ tiếng Anh. Người học chọn chủ đề, trình độ CEFR và từ mục tiêu, sau đó gõ đoạn văn và nhận kết quả tốc độ (WPM), độ chính xác và ký tự đúng. Phiên đăng nhập được lưu để theo dõi lịch sử. Guest có thể thử tính năng luyện tập cơ bản.

## Vai trò

| Vai trò | Quyền |
|---|---|
| Guest | Xem trang chủ, thư viện, chủ đề/từ vựng; tạo đoạn luyện và luyện gõ; không xem hoặc lưu lịch sử cá nhân. |
| User | Đăng ký/đăng nhập, sửa tên; luyện gõ; lưu và xem tối đa 50 phiên gần đây. |
| Admin | Các quyền user, dashboard thống kê, xem/khóa/mở khóa tài khoản, tạo/xóa chủ đề và từ vựng. |

## Chức năng MVP

1. **Tài khoản:** email hợp lệ, tên 2–60 ký tự, mật khẩu 8–72 ký tự; email duy nhất; bcrypt hash; JWT; trạng thái active/blocked; cập nhật tên hồ sơ.
2. **Thư viện:** 5 chủ đề mẫu (Travel, Technology, Daily Life, Education, Work); lọc A1/A2/B1; tìm theo từ khóa; xem nghĩa và chủ đề.
   - Trong khu vực học từ vựng, người học có thể yêu cầu Gemini thay bộ từ đang hiển thị bằng 9 từ mới cho chủ đề và cấp độ đang chọn; bộ mới được lưu và dùng trong quiz.
   - Từ được đánh dấu đã nhớ hoặc trả lời đúng trong quiz sẽ xuất hiện trong Từ đã lưu; từ trả lời sai vào danh sách Cần ôn theo cấp độ CEFR. Người dùng có thể xóa từ khỏi từng danh sách.
3. **Tạo nội dung:** chọn 1–15 từ, chủ đề, cấp độ, độ dài và kiểu đoạn; backend gọi AI provider tương thích OpenAI khi có key, nếu không dùng generator cục bộ; bổ sung từ mục tiêu còn thiếu.
4. **Luyện gõ:** chế độ thời gian hoặc số từ (10/25/50); chọn 15/30/60 giây ở chế độ thời gian; tô ký tự đúng/sai và vị trí hiện tại; timer bắt đầu khi gõ; đo WPM và accuracy.
5. **Kết quả/lịch sử:** lưu session có người dùng; xem lịch sử cá nhân; kết quả guest chỉ hiển thị ở phiên hiện tại.
6. **Quản trị:** CRUD chủ đề và từ vựng (xóa chủ đề bị chặn khi đã được tham chiếu trong lịch sử); khóa/mở khóa user; số liệu users/sessions/topics.

## Quy tắc tính kết quả

- Ký tự đúng so với văn bản đích theo vị trí; sai khác hoa/thường và dấu câu tính là lỗi.
- Accuracy = ký tự đúng / tổng ký tự đã nhập × 100.
- WPM = ký tự đúng / 5 / số phút đã luyện.
- Không lưu khi chưa nhập ký tự hoặc thời lượng bằng 0.
- Mỗi phiên được lưu một lần, dùng session ID do backend cấp.

## Trạng thái giao diện

Các trang thể hiện trạng thái rỗng, lỗi API, đang xử lý khi tạo nội dung và lịch sử rỗng. Kết quả phiên hoàn thành hiện ngay tại khu vực luyện tập.

## Ngoài phạm vi MVP

Nhập văn bản tự do, heatmap bàn phím, biểu đồ nâng cao, huy hiệu/thử thách, thi đấu realtime, giao diện tùy chỉnh, import CSV, kiểm duyệt nội dung AI, xóa/sửa từ và sửa đoạn văn đã tạo.

## Acceptance criteria

- Frontend React gọi REST API Node và dữ liệu seed đọc từ SQLite.
- Tạo tài khoản, đăng nhập, logout; mật khẩu trong DB là bcrypt hash.
- User lưu và chỉ đọc được session của mình; guest không truy cập history; endpoint admin từ chối user.
- Tìm/lọc thư viện, tạo đoạn luyện, đếm timer, tính kết quả và hiển thị loading/error/empty.
- Admin CRUD chủ đề/từ, khóa tài khoản; server kiểm tra input và quyền.
