# TypeMind AI

Website luyện gõ tiếng Anh cá nhân hóa: chọn chủ đề và cấp độ, luyện với đoạn văn có từ mục tiêu, xem WPM/độ chính xác và lưu tiến độ theo tài khoản. Giao diện responsive cho desktop và mobile.

## Yêu cầu

- Node.js 20 trở lên và npm.
- PostgreSQL Server must be running; create the `typemind` database and configure connection values in `.env`. The app creates its tables and sample vocabulary automatically.
- Tùy chọn: API key tương thích OpenAI để tạo đoạn văn bằng AI. Nếu không có key, ứng dụng dùng bộ tạo câu tích hợp để demo offline.

## Cài đặt và chạy

```bash
npm install
```

Sao chép `.env.example` thành `.env`, sau đó thay `JWT_SECRET` bằng chuỗi ngẫu nhiên dài. Dán Gemini API key vào dòng `GEMINI_API_KEY=` trong `.env`; model mặc định là `gemini-3.5-flash-lite`. Giữ key ở backend và không commit file `.env`.

```bash
npm run dev
```

Mở URL Vite hiển thị trong terminal (thường là `http://localhost:5173`). API chạy tại `http://localhost:4000`. Database và các bảng mẫu sẽ được tạo ở lần chạy đầu.

Build bản production và chạy server phục vụ cả frontend lẫn API:

```bash
npm run build
npm start
```

## Tài khoản và phân quyền

- Guest: xem thư viện từ và luyện tập; phiên luyện không đăng nhập không được gắn với tài khoản.
- User: đăng ký/đăng nhập, cập nhật tên, lưu lịch sử và xem tối đa 50 phiên gần đây.
- Admin: quản lý tài khoản, khóa/mở khóa, CRUD chủ đề và từ vựng.
- Tạo admin đầu tiên bằng cách đăng ký tài khoản rồi đổi `role` thành `admin` trong PostgreSQL. Ví dụ dùng psql: `UPDATE users SET role='admin' WHERE email='admin@example.com';`.

Mật khẩu được băm bằng bcryptjs; JWT có thời hạn 7 ngày. Không commit `.env` hoặc dữ liệu PostgreSQL.

## Lệnh

- `npm run dev` — frontend Vite và backend Node cùng lúc.
- `npm run build` — build frontend vào `dist/`.
- `npm start` — chạy API; nếu `dist/` tồn tại, server phục vụ luôn React app.

## Thành viên

- AnhTu2504
- CuMinhTuanLinh (LinhCMTHE191934)

## Tài liệu

- [Đặc tả chức năng](docs/FUNCTIONAL_SPECIFICATION.md)
- [Hướng dẫn triển khai](docs/IMPLEMENTATION_GUIDE.md)
- [Schema và ERD](docs/DATABASE_SCHEMA.md)
- [Kế hoạch slide demo](docs/SLIDES_OUTLINE.md)



