const express = require('express');
const router = express.Router();
const db = require('../database');
const { today } = require('../helpers/date');

// Hiển thị chi tiết sách theo id
router.get('/:code', (req, res) => {
  const param = req.params.code;

  db.get(
    `SELECT * FROM books WHERE code = ? OR id = ?`,
    [param, param],
    (err, book) => {
      if (err || !book) {
        return res.status(404).render('404', { title: 'Không tìm thấy sách' });
      }

      db.all(
        `SELECT * FROM comments WHERE book_id = ? ORDER BY created_at DESC`,
        [book.id],
        (err2, comments) => {
          if (err2) {
            return res.status(500).render('error', {
              title: 'Lỗi',
              message: 'Không thể tải bình luận.'
            });
          }
          res.render('book-detail', {
            title: book.title,
            book,
            comments,
            today: today(),
            success: req.query.success || null,
            error: req.query.error || null
          });
        }
      );
    }
  );
});

// Gửi bình luận và đánh giá cho sách
router.post('/:code/comments', (req, res) => {
  const param = req.params.code;
  const { name, email, rating, content } = req.body;

  if (!name || !email || !rating || !content) {
    return res.redirect(`/books/${param}?error=${encodeURIComponent('Vui lòng điền đầy đủ thông tin.')}`);
  }

  db.get(
    `SELECT id, code FROM books WHERE code = ? OR id = ?`,
    [param, param],
    (err, book) => {
      if (err || !book) {
        return res.status(404).render('404', { title: 'Không tìm thấy sách' });
      }

      const ratingNum = parseInt(rating, 10);
      if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
        return res.redirect(`/books/${param}?error=${encodeURIComponent('Điểm đánh giá phải từ 1 đến 5.')}`);
      }

      db.run(
        `INSERT INTO comments (book_id, name, email, rating, content) VALUES (?, ?, ?, ?, ?)`,
        [book.id, name.trim(), email.trim(), ratingNum, content.trim()],
        (err2) => {
          if (err2) {
            return res.redirect(`/books/${param}?error=${encodeURIComponent('Lỗi khi lưu bình luận.')}`);
          }
          res.redirect(`/books/${param}?success=${encodeURIComponent('Đã gửi bình luận thành công!')}`);
        }
      );
    }
  );
});

module.exports = router;