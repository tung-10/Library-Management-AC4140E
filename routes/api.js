const express = require('express');
const router = express.Router();
const db = require('../database');
const { hashPassword, checkPassword } = require('../helpers/password');
const { createToken } = require('../middleware/apiAuth');

// Đăng nhập
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Thiếu username hoặc password.' });
  }

  db.get(
    `SELECT * FROM users WHERE username = ?`,
    [username.trim()],
    (err, user) => {
      if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
      if (!user || !checkPassword(password, user.password)) {
        return res.status(401).json({ success: false, message: 'Sai tên đăng nhập hoặc mật khẩu.' });
      }
      res.json({
        success: true,
        token: createToken(user),
        user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role }
      });
    }
  );
});

// Đăng ký
router.post('/register', (req, res) => {
  const { full_name, username, password } = req.body;
  if (!full_name || !username || !password) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 6 ký tự.' });
  }

  db.get(`SELECT id FROM users WHERE username = ?`, [username.trim()], (err, existing) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    if (existing) return res.status(400).json({ success: false, message: 'Tên đăng nhập đã được sử dụng.' });

    db.run(
      `INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, 'user')`,
      [username.trim(), hashPassword(password), full_name.trim()],
      (err2) => {
        if (err2) return res.status(500).json({ success: false, message: 'Không thể tạo tài khoản.' });
        res.status(201).json({ success: true, message: 'Đăng ký thành công.' });
      }
    );
  });
});

// Lấy sách nổi bật
router.get('/featured', (req, res) => {
  db.get(`SELECT * FROM books WHERE is_featured = 1 LIMIT 1`, (err, book) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    res.json({ success: true, book: book || null });
  });
});

// Lấy danh sách sách theo thể loại
router.get('/books', (req, res) => {
  const q = (req.query.q || '').trim();
  if (q) {
    const like = `%${q}%`;
    return db.all(
      `SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR code LIKE ? OR category LIKE ? ORDER BY id DESC`,
      [like, like, like, like],
      (err, rows) => {
        if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
        res.json({ success: true, data: rows });
      }
    );
  }

  db.all(`SELECT * FROM books ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    res.json({ success: true, data: rows });
  });
});

// Lấy thông tin sách theo id
router.get('/books/:code', (req, res) => {
  const code = req.params.code;
  db.get(
    `SELECT * FROM books WHERE code = ? OR id = ?`,
    [code, code],
    (err, book) => {
      if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
      if (!book) return res.status(404).json({ success: false, message: 'Không tìm thấy sách.' });

      db.all(
        `SELECT * FROM comments WHERE book_id = ? ORDER BY created_at DESC`,
        [book.id],
        (err2, comments) => {
          if (err2) return res.status(500).json({ success: false, message: 'Lỗi server.' });
          res.json({ success: true, book, comments });
        }
      );
    }
  );
});

// Gửi bình luận và đánh giá sách
router.post('/books/:code/comments', (req, res) => {
  const code = req.params.code;
  const { name, email, rating, content } = req.body;

  if (!name || !email || !rating || !content) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin.' });
  }

  db.get(`SELECT id FROM books WHERE code = ? OR id = ?`, [code, code], (err, book) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    if (!book) return res.status(404).json({ success: false, message: 'Không tìm thấy sách.' });

    const ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ success: false, message: 'Điểm đánh giá phải từ 1 đến 5.' });
    }

    db.run(
      `INSERT INTO comments (book_id, name, email, rating, content) VALUES (?, ?, ?, ?, ?)`,
      [book.id, name.trim(), email.trim(), ratingNum, content.trim()],
      function (err2) {
        if (err2) return res.status(500).json({ success: false, message: 'Lỗi lưu bình luận.' });
        res.status(201).json({
          success: true,
          message: 'Đã gửi bình luận thành công.',
          commentId: this.lastID
        });
      }
    );
  });
});

// Gửi ý kiến liên hệ
router.post('/contacts', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền họ tên, email và nội dung.' });
  }

  db.run(
    `INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)`,
    [name.trim(), email.trim(), (subject || '').trim(), message.trim()],
    function (err) {
      if (err) return res.status(500).json({ success: false, message: 'Lỗi lưu liên hệ.' });
      res.status(201).json({
        success: true,
        message: 'Gửi ý kiến liên hệ thành công.',
        contactId: this.lastID
      });
    }
  );
});

module.exports = router;
