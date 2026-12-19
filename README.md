# Studeal

Chợ đồ cũ cho sinh viên các trường đại học tại TP.HCM: mua bán giáo trình, máy tính, đồ dùng học tập. Sàn giữ tiền đến khi người mua nhận hàng và thu phí 2%.

**Demo:** https://studeal.namprojects.site (bấm *Vào chợ*, có sẵn tài khoản demo để thử)

![Trang chủ Studeal](docs/home.png)

![Trang chi tiết sản phẩm](docs/product.png)

## Tính năng

- **Giao dịch giữ tiền hộ (escrow)**: tiền chỉ chuyển cho người bán sau khi người mua xác nhận nhận hàng.
- **Xác thực sinh viên**: đăng nhập bằng mật khẩu kèm OTP qua email; email `.edu.vn` được gắn huy hiệu trường.
- **Ẩn danh hai chiều**: người mua và người bán chỉ thấy bí danh và tên trường của nhau.
- **Trả giá và nhắn tin**: tin nhắn chứa thông tin liên hệ hoặc rủ thanh toán ngoài sàn bị chặn bằng bộ lọc quy tắc kết hợp AI.
- **Trợ lý AI**: tìm sản phẩm và mở đúng trang bằng tool calling, nhận cả ảnh đính kèm.
- Giao diện sáng/tối, chạy được trên điện thoại.

## Công nghệ

| Phần | Dùng |
|---|---|
| Backend | Node.js, Express, sql.js (SQLite WASM), JWT, bcrypt, Nodemailer |
| Frontend | Hugo, Tailwind CSS, JavaScript thuần |
| Hạ tầng | Google Cloud VM, Nginx, PM2, Cloudflare, Resend |

## Chạy trên máy

Cần Node.js 18 trở lên và Hugo Extended 0.146 trở lên.

```bash
cd frontend
hugo --gc --minify
cd ../backend
npm install
npm start
```

Mở http://localhost:3001. Lần chạy đầu tự tạo cơ sở dữ liệu và nạp dữ liệu mẫu.

Biến môi trường, tài khoản demo và cấu hình gửi email: xem [backend/README.md](backend/README.md).
