const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  db.all(`SELECT * FROM books ORDER BY id DESC`, [], (err, books) => {
    if (err) {
      return res.status(500).render('error', {
        title: 'Lỗi',
        message: 'Không thể tải danh sách sách.'
      });
    }
    const featuredBook = books.find((b) => b.is_featured === 1) || books[0] || null;
    const categories = [];
    books.forEach((b) => {
      if (!categories.includes(b.category)) categories.push(b.category);
    });

    res.render('index', {
      title: 'Trang chủ - Thư viện sách',
      books,
      categories,
      featuredBook
    });
  });
});

module.exports = router;