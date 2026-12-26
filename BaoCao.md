# Báo cáo bài tập lớn: Website và app quản lý thư viện sách

**Nhóm 3**

| MSSV | Họ tên |
|---|---|
| 20233877 | Lê Thị Thảo |
| 20233884 | Nguyễn Quang Tùng |
| 20233834 | Nguyễn Thị Mai Chinh |

**Công nghệ:** Node.js, Express, EJS, SQLite (website và API); React Native với TypeScript, Expo, React Navigation (mobile app).

## 1. Các chức năng

### Website

- **Người dùng:** đăng ký, đăng nhập, đăng xuất. Có 2 loại tài khoản là `admin` và `user`.
- **Trang chủ:** danh sách sách, tìm theo tên hoặc tác giả, lọc theo thể loại và trạng thái.
- **Popup quảng cáo:** hiện sau 1 phút ở trang chủ. Khi bấm đóng, trang lưu cookie `popup_closed` nên lần sau không hiện lại.
- **Trang chi tiết sách** (`/books/<mã sách>`): thông tin sách, form bình luận và đánh giá từ 1 đến 5 sao, danh sách bình luận công khai.
- **Mượn sách:** người dùng gửi yêu cầu mượn và theo dõi trạng thái. Admin duyệt, từ chối hoặc xóa phiếu khi sách đã được trả. Số lượng sách tự giảm khi duyệt và tăng khi trả.
- **Giới thiệu và liên hệ:** thông tin thư viện, form gửi ý kiến.
- **Trang quản trị:** tổng lượt xem website; thêm, sửa, xóa sách và tải ảnh bìa; xem và xóa bình luận; xem và xóa ý kiến liên hệ.
- **Responsive:** trên 1200px hiển thị 4 cột, từ 801px đến 1200px hiển thị 2 cột, từ 800px trở xuống hiển thị 1 cột và menu thu gọn.

### Mobile app

- Màn hình chính: danh sách sách, tìm kiếm. Popup quảng cáo hiện sau 1 phút, đã đóng thì lần sau không hiện lại.
- Màn hình đăng nhập, đăng ký.
- Màn hình chi tiết sách: xem thông tin, gửi yêu cầu mượn, xem và gửi bình luận, đánh giá.
- Màn hình phiếu mượn: người dùng xem phiếu của mình, admin duyệt, từ chối, xóa phiếu.
- Màn hình quản trị: lượt xem website; thêm, sửa, xóa sách; xem và xóa bình luận, ý kiến liên hệ.
- Màn hình ý kiến và liên hệ.
- App lấy và gửi dữ liệu qua API của website:

| API | Chức năng |
|---|---|
| `POST /api/login` | Đăng nhập, trả về token |
| `POST /api/register` | Đăng ký tài khoản |
| `GET /api/featured` | Sách quảng cáo trong popup |
| `GET /api/books?q=...` | Danh sách sách, tìm kiếm |
| `GET /api/books/:code` | Chi tiết sách và bình luận |
| `POST /api/books/:code/comments` | Gửi bình luận |
| `POST /api/contacts` | Gửi ý kiến liên hệ |
| `GET`, `POST /api/borrows` | Xem phiếu mượn, gửi yêu cầu mượn (cần đăng nhập) |
| `PUT /api/borrows/:id/accept`, `/reject` | Duyệt, từ chối phiếu (cần admin) |
| `DELETE /api/borrows/:id` | Xóa phiếu |
| `GET /api/admin` | Lượt xem, bình luận, liên hệ (cần admin) |
| `POST`, `PUT`, `DELETE /api/admin/books` | Thêm, sửa, xóa sách (cần admin) |
| `DELETE /api/admin/comments/:id`, `/contacts/:id` | Xóa bình luận, liên hệ (cần admin) |

Các API cần đăng nhập kiểm tra token (JSON Web Token) mà app gửi trong header `Authorization`.

## 2. Mức độ hoàn thiện

| Yêu cầu | Mức độ |
|---|---|
| Lưu dữ liệu bằng database | Hoàn thành |
| Đăng nhập, đăng xuất, phân quyền admin và user | Hoàn thành |
| Trang nội dung theo mã, bình luận và đánh giá | Hoàn thành |
| Popup sau 1 phút, ghi nhớ bằng cookie | Hoàn thành |
| Trang giới thiệu và form liên hệ | Hoàn thành |
| Trang quản trị | Hoàn thành |
| Responsive theo 2 mốc 800px và 1200px | Hoàn thành |
| Mobile app: màn hình chính, đăng nhập, nội dung và bình luận, liên hệ; giao tiếp bằng API | Hoàn thành |
| Mobile app, phần làm thêm: đăng ký, popup, mượn sách, quản trị | Hoàn thành |

**Hạn chế:** app chưa tải được ảnh bìa lên và chưa chọn được sách nổi bật, admin làm hai việc này trên website. App chưa ghi nhớ đăng nhập sau khi tắt.

## 3. Phân công nhiệm vụ

| Thành viên | Nhiệm vụ |
|---|---|
| Lê Thị Thảo | Database, authentication, administration, routing |
| Nguyễn Quang Tùng | Mobile app, API |
| Nguyễn Thị Mai Chinh | Trang chu, popup, chi tiet sach, muon sach, lien he, responsive|

## 4. Hướng dẫn cài đặt và sử dụng

### Website

Cần cài Node.js. Mở terminal ở thư mục `ThuVienSach`:

```
npm install
npm start
```

Mở http://localhost:3000. Lần chạy đầu tiên, chương trình tự tạo file `library.db` và nạp dữ liệu từ `sample-data.sql`.

| Tài khoản | Mật khẩu | Loại |
|---|---|---|
| admin | admin123 | Quản trị viên |
| user | user123 | Người dùng |

### Mobile app

1. Chạy website trước.
2. Sửa `SERVER_URL` trong `mobile/src/config.ts`:
   - Máy ảo Android: `http://10.0.2.2:3000`
   - Điện thoại thật: `http://<IP của laptop>:3000`, điện thoại và laptop dùng chung Wi-Fi.
   - Chạy thử bằng trình duyệt: `http://localhost:3000`, rồi dùng lệnh `npm run web`.
3. Mở terminal thứ hai:

```
cd mobile
npm install
npm start
```

4. Nhấn `a` để mở trên máy ảo Android, hoặc quét mã QR bằng Expo Go bản SDK 52 trên điện thoại Android (tải tại https://expo.dev/go).

### Cấu trúc project

```
server.js          Khởi động server, khai báo middleware và router
database.js        Kết nối SQLite và tạo bảng
sample-data.sql    Dữ liệu mẫu
routes/            Xử lý đường dẫn: trang chủ, sách, mượn sách, đăng nhập, admin, API
middleware/        Kiểm tra đăng nhập và quyền admin (auth.js cho website, apiAuth.js cho API)
helpers/           Hàm dùng chung: ngày tháng, băm mật khẩu
views/             Giao diện EJS
public/            CSS, JavaScript phía client, ảnh
mobile/App.tsx     Khai báo các màn hình
mobile/src/        api.ts, config.ts, types.ts, UserContext.ts, components/ và screens/
```
