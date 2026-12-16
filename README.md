# TypeMind AI

Website luyá»‡n gÃµ tiáº¿ng Anh cÃ¡ nhÃ¢n hÃ³a: chá»n chá»§ Ä‘á» vÃ  cáº¥p Ä‘á»™, luyá»‡n vá»›i Ä‘oáº¡n vÄƒn cÃ³ tá»« má»¥c tiÃªu, xem WPM/Ä‘á»™ chÃ­nh xÃ¡c vÃ  lÆ°u tiáº¿n Ä‘á»™ theo tÃ i khoáº£n. Giao diá»‡n responsive cho desktop vÃ  mobile.

## YÃªu cáº§u

- Node.js 20 trá»Ÿ lÃªn vÃ  npm.
- PostgreSQL Server must be running; create the `typemind` database and configure connection values in `.env`. The app creates its tables and sample vocabulary automatically.
- TÃ¹y chá»n: API key tÆ°Æ¡ng thÃ­ch OpenAI Ä‘á»ƒ táº¡o Ä‘oáº¡n vÄƒn báº±ng AI. Náº¿u khÃ´ng cÃ³ key, á»©ng dá»¥ng dÃ¹ng bá»™ táº¡o cÃ¢u tÃ­ch há»£p Ä‘á»ƒ demo offline.

## CÃ i Ä‘áº·t vÃ  cháº¡y

```bash
npm install
```

Sao chép `.env.example` thành `.env`, sau đó thay `JWT_SECRET` bằng chuỗi ngẫu nhiên dài. Dán Gemini API key vào dòng `GEMINI_API_KEY=` trong `.env`; model mặc định là `gemini-3.5-flash-lite`. Giữ key ở backend và không commit file `.env`.

```bash
npm run dev
```

Má»Ÿ URL Vite hiá»ƒn thá»‹ trong terminal (thÆ°á»ng lÃ  `http://localhost:5173`). API cháº¡y táº¡i `http://localhost:4000`. Database vÃ  cÃ¡c báº£ng máº«u sáº½ Ä‘Æ°á»£c táº¡o á»Ÿ láº§n cháº¡y Ä‘áº§u.

Build báº£n production vÃ  cháº¡y server phá»¥c vá»¥ cáº£ frontend láº«n API:

```bash
npm run build
npm start
```

## TÃ i khoáº£n vÃ  phÃ¢n quyá»n

- Guest: xem thÆ° viá»‡n tá»« vÃ  luyá»‡n táº­p; phiÃªn luyá»‡n khÃ´ng Ä‘Äƒng nháº­p khÃ´ng Ä‘Æ°á»£c gáº¯n vá»›i tÃ i khoáº£n.
- User: Ä‘Äƒng kÃ½/Ä‘Äƒng nháº­p, cáº­p nháº­t tÃªn, lÆ°u lá»‹ch sá»­ vÃ  xem tá»‘i Ä‘a 50 phiÃªn gáº§n Ä‘Ã¢y.
- Admin: quáº£n lÃ½ tÃ i khoáº£n, khÃ³a/má»Ÿ khÃ³a, CRUD chá»§ Ä‘á» vÃ  tá»« vá»±ng.
- Táº¡o admin Ä‘áº§u tiÃªn báº±ng cÃ¡ch Ä‘Äƒng kÃ½ tÃ i khoáº£n rá»“i Ä‘á»•i `role` thÃ nh `admin` trong PostgreSQL. VÃ­ dá»¥ dÃ¹ng psql: `UPDATE users SET role='admin' WHERE email='admin@example.com';`.

Máº­t kháº©u Ä‘Æ°á»£c bÄƒm báº±ng bcryptjs; JWT cÃ³ thá»i háº¡n 7 ngÃ y. KhÃ´ng commit `.env` hoáº·c dá»¯ liá»‡u PostgreSQL.

## Lá»‡nh

- `npm run dev` â€” frontend Vite vÃ  backend Node cÃ¹ng lÃºc.
- `npm run build` â€” build frontend vÃ o `dist/`.
- `npm start` â€” cháº¡y API; náº¿u `dist/` tá»“n táº¡i, server phá»¥c vá»¥ luÃ´n React app.

## ThÃ nh viÃªn

- AnhTu2504
- CuMinhTuanLinh (LinhCMTHE191934)

## TÃ i liá»‡u

- [Äáº·c táº£ chá»©c nÄƒng](docs/FUNCTIONAL_SPECIFICATION.md)
- [HÆ°á»›ng dáº«n triá»ƒn khai](docs/IMPLEMENTATION_GUIDE.md)
- [Schema vÃ  ERD](docs/DATABASE_SCHEMA.md)
- [Káº¿ hoáº¡ch slide demo](docs/SLIDES_OUTLINE.md)



