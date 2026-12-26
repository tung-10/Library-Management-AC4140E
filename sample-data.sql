-- Dữ liệu mẫu, được nạp tự động khi chạy server lần đầu

INSERT INTO site_stats (id, total_views) VALUES (1, 0);

-- Mật khẩu đã băm. Mật khẩu gốc: admin / admin123, user / user123
INSERT INTO users (id, username, password, full_name, role) VALUES
  (1, 'admin', '57c458b47345ab73:2576c7616dadda9f0f990fa13e987fc5682b8a37f7711d6d634b6b889b436534', 'Quản trị viên', 'admin'),
  (2, 'user', 'de914488fd97e11e:c06e1f699ca10d57389447d725bf704dc2807076d89a3f3ac6a67937234856fe', 'Độc giả 1', 'user');

INSERT INTO books (code, title, author, category, publisher, year, quantity, description, is_featured, cover_image) VALUES
  ('BOOK001', 'Lập trình Web cơ bản', 'Nguyễn Văn A', 'Công nghệ thông tin', 'NXB Bách Khoa', 2025, 15, 'Giáo trình hướng dẫn HTML, CSS, JavaScript, Node.js và Express cho sinh viên.', 1, '/images/books/book001.jpg'),
  ('BOOK002', 'Cơ sở dữ liệu', 'Trần Thị B', 'Công nghệ thông tin', 'NXB Giáo Dục', 2024, 11, 'Kiến thức nền tảng về thiết kế lược đồ quan hệ, chuẩn hóa và truy vấn SQL.', 0, '/images/books/book002.jpg'),
  ('BOOK003', 'Lập trình di động', 'Lê Văn C', 'Công nghệ thông tin', 'NXB Bách Khoa', 2026, 8, 'Xây dựng ứng dụng di động đa nền tảng kết nối REST API với máy chủ web.', 0, '/images/books/book003.jpg'),
  ('BOOK004', 'Giải tích I', 'Phạm Văn D', 'Giáo trình', 'NXB Bách Khoa', 2023, 20, 'Giới hạn, đạo hàm, tích phân của hàm một biến và hàm nhiều biến.', 0, '/images/books/book004.jpg'),
  ('BOOK005', 'Dế Mèn phiêu lưu ký', 'Tô Hoài', 'Văn học', 'NXB Kim Đồng', 2020, 6, 'Những chuyến phiêu lưu của chú Dế Mèn qua thế giới các loài vật.', 0, '/images/books/book005.jpg'),
  ('BOOK006', 'Số đỏ', 'Vũ Trọng Phụng', 'Văn học', 'NXB Văn học', 2019, 4, 'Tiểu thuyết trào phúng về xã hội thành thị Việt Nam trước năm 1945.', 0, '/images/books/book006.jpg'),
  ('BOOK007', 'Tắt đèn', 'Ngô Tất Tố', 'Văn học', 'NXB Văn học', 2018, 0, 'Câu chuyện của chị Dậu trong mùa sưu thuế ở làng quê Bắc Bộ.', 0, '/images/books/book007.jpg'),
  ('BOOK008', 'Truyện Kiều', 'Nguyễn Du', 'Văn học', 'NXB Văn học', 2021, 7, 'Truyện thơ Nôm viết theo thể lục bát về cuộc đời Thúy Kiều.', 0, '/images/books/book008.jpg'),
  ('BOOK009', 'Lược sử thời gian', 'Stephen Hawking', 'Khoa học', 'NXB Trẻ', 2022, 5, 'Giới thiệu về vũ trụ, hố đen và thời gian cho người đọc phổ thông.', 0, '/images/books/book009.jpg'),
  ('BOOK010', 'Nguồn gốc các loài', 'Charles Darwin', 'Khoa học', 'NXB Tri Thức', 2017, 3, 'Tác phẩm trình bày học thuyết tiến hóa bằng chọn lọc tự nhiên.', 0, '/images/books/book010.jpg'),
  ('BOOK011', 'Đắc nhân tâm', 'Dale Carnegie', 'Kỹ năng', 'NXB Tổng hợp', 2020, 9, 'Các nguyên tắc giao tiếp và ứng xử trong đời sống, công việc.', 0, '/images/books/book011.jpg'),
  ('BOOK012', 'Đại Việt sử ký toàn thư', 'Ngô Sĩ Liên', 'Lịch sử', 'NXB Khoa học Xã hội', 2016, 2, 'Bộ chính sử của Đại Việt được biên soạn dưới triều Hậu Lê.', 0, '/images/books/book012.jpg');

INSERT INTO comments (book_id, name, email, rating, content) VALUES
  (1, 'Độc giả 1', 'docgia1@example.com', 5, 'Sách trình bày dễ hiểu, có nhiều ví dụ.'),
  (1, 'Mai Chinh', 'mchinh@example.com', 4, 'Nên có thêm bài tập ở cuối chương.'),
  (5, 'Lê Thảo', 'lthao@example.com', 5, 'Đọc lại vẫn thấy hay.');

INSERT INTO contacts (name, email, subject, message) VALUES
  ('Độc giả 1', 'docgia1@example.com', 'Giờ mở cửa', 'Thư viện có mở cửa Chủ nhật không?');

-- Mỗi trạng thái mượn sách có một phiếu mẫu
INSERT INTO borrows (user_id, book_id, borrower_name, borrower_email, borrow_date, borrow_days, due_date, status, note) VALUES
  (2, 2, 'Độc giả 1', 'docgia1@example.com', date('now', 'localtime'), 14, date('now', 'localtime', '+14 days'), 'accepted', ''),
  (2, 3, 'Độc giả 1', 'docgia1@example.com', date('now', 'localtime'), 7, NULL, 'pending', 'Mượn làm bài tập lớn'),
  (2, 9, 'Độc giả 1', 'docgia1@example.com', date('now', 'localtime'), 30, NULL, 'rejected', '');
