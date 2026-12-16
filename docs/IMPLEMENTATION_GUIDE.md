# IMPLEMENTATION_GUIDE — TypeMind AI

## Công nghệ

- Frontend: React 18, Vite, React Router, CSS responsive.
- Backend: Node.js ES modules, Express REST API.
- Database: PostgreSQL qua `pg`; schema và seed được khởi tạo tự động.
- Bảo mật: bcryptjs, JWT, prepared statements, role middleware, environment variables.
- Tạo đoạn AI: endpoint chat completions tương thích OpenAI; local fallback để demo không cần secret.

## Các bước triển khai

1. Khởi tạo ứng dụng React/Vite và cấu hình proxy `/api` về Express port 4000.
2. Tạo bảng `users`, `topics`, `vocabulary`, `practice_sessions` cùng khóa ngoại/index; thêm chủ đề và từ mẫu khi DB còn trống.
3. Xây dựng đăng ký/đăng nhập với bcrypt và JWT; middleware xác thực người dùng và kiểm tra vai trò admin.
4. Viết API topics/vocabulary, tạo văn bản, lưu phiên, xem lịch sử, thống kê và route quản trị. API dùng status code 400/401/403/404/409 phù hợp.
5. Dựng trang home, library, practice, auth, history và admin bằng React Router; lấy dữ liệu qua REST API.
6. Tại trang practice, chọn từ mục tiêu; timer bắt đầu từ ký tự đầu tiên (chế độ số từ dùng giới hạn an toàn 5 phút); so sánh từng ký tự; tổng hợp WPM/accuracy rồi gọi API lưu session.
7. Cấu hình `.env`, build Vite vào `dist/`; Express phục vụ app đã build để chạy production một tiến trình.

## API chính

| Method | Endpoint | Quyền | Mục đích |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public | Tài khoản |
| GET/PATCH | `/api/auth/me` | User | Hồ sơ hiện tại |
| GET | `/api/topics`, `/api/vocabulary` | Public | Tìm/lọc thư viện |
| POST | `/api/ai/generate` | Public | Tạo đoạn văn mục tiêu |
| POST | `/api/practice/sessions` | Guest/User | Tính và lưu kết quả nếu có token |
| GET | `/api/practice/history` | User | Lịch sử cá nhân |
| GET | `/api/admin/overview`, `/api/admin/users` | Admin | Dashboard và người dùng |
| PATCH | `/api/admin/users/:id/status` | Admin | Khóa/mở khóa |
| POST/DELETE | `/api/admin/topics` | Admin | Tạo/xóa chủ đề |
| POST/DELETE | `/api/admin/vocabulary` | Admin | Thêm/xóa từ |

## Demo

1. Chạy `npm install`, sao chép `.env.example` thành `.env`, đặt `JWT_SECRET`, rồi `npm run dev`.
2. Vào `/practice`, tạo đoạn văn, gõ thử và xem WPM/accuracy.
3. Đăng ký tài khoản, luyện lại và mở `/history` để xem phiên đã lưu.
4. Nâng quyền một tài khoản thành admin theo README, đăng nhập lại và mở `/admin`.
5. Tạo chủ đề/từ mới, kiểm tra nội dung ở `/library`; khóa một user để xem trạng thái tài khoản.

## Phân chia công việc gợi ý

- AnhTu2504: frontend React, trải nghiệm luyện gõ, responsive UI.
- CuMinhTuanLinh: API/auth/database, validation và tích hợp tạo đoạn AI.
- Cả nhóm: tài liệu, acceptance criteria, slide và demo. Chia nhánh theo feature, mỗi thành viên commit phần mình.
