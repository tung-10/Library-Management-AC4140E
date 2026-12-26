const express = require('express');
const router = express.Router();
const db = require('../database');
const { checkAuthorization, checkAdmin } = require('../middleware/apiAuth');

router.use(checkAuthorization, checkAdmin);

// Trang quản trị
router.get('/', (req, res) => {
  db.get(`SELECT total_views FROM site_stats WHERE id = 1`, (err, stat) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });

    db.all(
      `SELECT c.*, b.title AS book_title
       FROM comments c
       JOIN books b ON c.book_id = b.id
       ORDER BY c.created_at DESC`,
      (err2, comments) => {
        if (err2) return res.status(500).json({ success: false, message: 'Lỗi server.' });

        db.all(`SELECT * FROM contacts ORDER BY created_at DESC`, (err3, contacts) => {
          if (err3) return res.status(500).json({ success: false, message: 'Lỗi server.' });
          res.json({ success: true, totalViews: stat.total_views, comments, contacts });
        });
      }
    );
  });
});

// Lấy thông tin sách theo id
function getBookValues(body) {
  return [
    body.code.trim(),
    body.title.trim(),
    body.author.trim(),
    body.category.trim(),
    (body.publisher || '').trim(),
    parseInt(body.year, 10) || new Date().getFullYear(),
    Math.max(0, parseInt(body.quantity, 10) || 0),
    (body.description || '').trim()
  ];
}

function checkBook(req, res, next) {
  const { code, title, author, category } = req.body;
  if (!code || !title || !author || !category) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập mã sách, tên sách, tác giả và thể loại.' });
  }
  next();
}

// Thêm sách
router.post('/books', checkBook, (req, res) => {
  db.run(
    `INSERT INTO books (code, title, author, category, publisher, year, quantity, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    getBookValues(req.body),
    (err) => {
      if (err) return res.status(400).json({ success: false, message: 'Không thể thêm sách (mã sách có thể bị trùng).' });
      res.status(201).json({ success: true, message: 'Đã thêm sách.' });
    }
  );
});

// Sửa sách
router.put('/books/:id', checkBook, (req, res) => {
  db.run(
    `UPDATE books
     SET code = ?, title = ?, author = ?, category = ?, publisher = ?, year = ?, quantity = ?, description = ?
     WHERE id = ?`,
    [...getBookValues(req.body), req.params.id],
    function (err) {
      if (err || this.changes === 0) {
        return res.status(400).json({ success: false, message: 'Không thể sửa sách (mã sách có thể bị trùng).' });
      }
      res.json({ success: true, message: 'Đã cập nhật sách.' });
    }
  );
});

function deleteFrom(table) {
  return (req, res) => {
    db.run(`DELETE FROM ${table} WHERE id = ?`, [req.params.id], function (err) {
      if (err || this.changes === 0) {
        return res.status(400).json({ success: false, message: 'Không thể xóa.' });
      }
      res.json({ success: true, message: 'Đã xóa.' });
    });
  };
}

// Xóa sách
router.delete('/books/:id', deleteFrom('books'));

// Xóa bình luận
router.delete('/comments/:id', deleteFrom('comments'));

// Xóa ý kiến liên hệ
router.delete('/contacts/:id', deleteFrom('contacts'));

module.exports = router;
