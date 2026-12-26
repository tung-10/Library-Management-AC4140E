const express = require('express');
const path = require('path');
const fileUpload = require('express-fileupload');
const router = express.Router();
const db = require('../database');
const { requireAdmin } = require('../middleware/auth');
const { addDays } = require('../helpers/date');

const uploadDir = path.join(__dirname, '..', 'public', 'images', 'books');

router.use(requireAdmin);

// Upload ảnh bìa sách
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }));

function saveCover(req, oldPath, callback) {
  const file = req.files ? req.files.cover_image : null;
  if (!file) return callback(null, oldPath);

  const ext = path.extname(file.name).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    return callback(new Error('Chỉ chấp nhận file ảnh JPG, PNG, WEBP.'));
  }

  const fileName = Date.now() + ext;
  file.mv(path.join(uploadDir, fileName), (err) => {
    if (err) return callback(new Error('Không thể lưu ảnh bìa.'));
    callback(null, '/images/books/' + fileName);
  });
}

// Trang quản trị: lượt xem, danh sách sách, bình luận, liên hệ
router.get('/', (req, res, next) => {
  db.get(`SELECT total_views FROM site_stats WHERE id = 1`, (err, stat) => {
    if (err) return next(err);

    db.all(`SELECT * FROM books ORDER BY id DESC`, (err2, books) => {
      if (err2) return next(err2);

      db.all(
        `SELECT c.*, b.title AS book_title
         FROM comments c
         JOIN books b ON c.book_id = b.id
         ORDER BY c.created_at DESC`,
        (err3, comments) => {
          if (err3) return next(err3);

          db.all(`SELECT * FROM contacts ORDER BY created_at DESC`, (err4, contacts) => {
            if (err4) return next(err4);

            res.render('admin/dashboard', {
              title: 'Trang Quản trị',
              totalViews: stat.total_views,
              books,
              comments,
              contacts,
              success: req.query.success || null,
              error: req.query.error || null
            });
          });
        }
      );
    });
  });
});

// Thêm sách mới
router.post('/books', (req, res) => {
  const { code, title, author, category, publisher, year, quantity, description } = req.body;

  if (!code || !title || !author || !category) {
    return res.redirect('/admin?error=' + encodeURIComponent('Vui lòng nhập đầy đủ mã sách, tên sách, tác giả và thể loại.'));
  }

  const cleanCode = code.trim();
  const qty = Math.max(0, parseInt(quantity, 10) || 0);
  const pubYear = parseInt(year, 10) || new Date().getFullYear();

  db.get(`SELECT id FROM books WHERE code = ?`, [cleanCode], (err, existing) => {
    if (err) {
      return res.redirect('/admin?error=' + encodeURIComponent('Lỗi kiểm tra mã sách.'));
    }
    if (existing) {
      return res.redirect('/admin?error=' + encodeURIComponent('Mã sách này đã tồn tại.'));
    }

    saveCover(req, '/images/books/default.jpg', (coverErr, imagePath) => {
      if (coverErr) {
        return res.redirect('/admin?error=' + encodeURIComponent(coverErr.message));
      }

      db.run(
        `INSERT INTO books (code, title, author, category, publisher, year, quantity, cover_image, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          cleanCode,
          title.trim(),
          author.trim(),
          category.trim(),
          (publisher || '').trim(),
          pubYear,
          qty,
          imagePath,
          (description || '').trim()
        ],
        (err2) => {
          if (err2) {
            return res.redirect('/admin?error=' + encodeURIComponent('Không thể thêm sách mới.'));
          }
          res.redirect('/admin?success=' + encodeURIComponent('Đã thêm sách mới thành công.'));
        }
      );
    });
  });
});

// Sửa thông tin sách
router.get('/books/edit/:id', (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  if (isNaN(bookId)) {
    return res.redirect('/admin?error=' + encodeURIComponent('ID sách không hợp lệ.'));
  }

  db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
    if (err || !book) {
      return res.redirect('/admin?error=' + encodeURIComponent('Không tìm thấy sách cần sửa.'));
    }
    res.render('admin/edit-book', {
      title: 'Chỉnh sửa Sách',
      book
    });
  });
});

router.post('/books/edit/:id', (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  const { code, title, author, category, publisher, year, quantity, description, is_featured } = req.body;

  if (isNaN(bookId) || !code || !title || !author || !category) {
    return res.redirect('/admin?error=' + encodeURIComponent('Vui lòng nhập đầy đủ thông tin bắt buộc.'));
  }

  db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, existing) => {
    if (err || !existing) {
      return res.redirect('/admin?error=' + encodeURIComponent('Không tìm thấy sách.'));
    }

    const qty = Math.max(0, parseInt(quantity, 10) || 0);
    const pubYear = parseInt(year, 10) || existing.year || new Date().getFullYear();
    const featured = is_featured === '1' ? 1 : 0;

    saveCover(req, existing.cover_image, (coverErr, imagePath) => {
      if (coverErr) {
        return res.redirect('/admin?error=' + encodeURIComponent(coverErr.message));
      }

      db.run(
        `UPDATE books
         SET code = ?, title = ?, author = ?, category = ?, publisher = ?, year = ?,
             quantity = ?, cover_image = ?, description = ?, is_featured = ?
         WHERE id = ?`,
        [
          code.trim(),
          title.trim(),
          author.trim(),
          category.trim(),
          (publisher || '').trim(),
          pubYear,
          qty,
          imagePath,
          (description || '').trim(),
          featured,
          bookId
        ],
        (err2) => {
          if (err2) {
            return res.redirect('/admin?error=' + encodeURIComponent('Không thể cập nhật sách (mã sách có thể bị trùng).'));
          }
          if (featured === 1) {
            db.run(`UPDATE books SET is_featured = 0 WHERE id <> ?`, [bookId]);
          }
          res.redirect('/admin?success=' + encodeURIComponent('Đã cập nhật thông tin sách thành công.'));
        }
      );
    });
  });
});

// Xóa sách 
router.post('/books/:id/delete', (req, res) => {
  const bookId = parseInt(req.params.id, 10);
  if (isNaN(bookId)) {
    return res.redirect('/admin?error=' + encodeURIComponent('ID sách không hợp lệ.'));
  }

  db.serialize(() => {
    db.run(`DELETE FROM comments WHERE book_id = ?`, [bookId]);
    db.run(`DELETE FROM borrows WHERE book_id = ?`, [bookId]);
    db.run(`DELETE FROM books WHERE id = ?`, [bookId], function (err) {
      if (err || this.changes === 0) {
        return res.redirect('/admin?error=' + encodeURIComponent('Không thể xóa sách.'));
      }
      res.redirect('/admin?success=' + encodeURIComponent('Đã xóa sách thành công.'));
    });
  });
});

// Xóa bình luận
router.post('/comments/:id/delete', (req, res) => {
  const commentId = parseInt(req.params.id, 10);
  db.run(`DELETE FROM comments WHERE id = ?`, [commentId], function (err) {
    if (err || this.changes === 0) {
      return res.redirect('/admin?error=' + encodeURIComponent('Không thể xóa bình luận.'));
    }
    res.redirect('/admin?success=' + encodeURIComponent('Đã xóa bình luận.'));
  });
});

// Xóa ý kiến liên hệ
router.post('/contacts/:id/delete', (req, res) => {
  const contactId = parseInt(req.params.id, 10);
  db.run(`DELETE FROM contacts WHERE id = ?`, [contactId], function (err) {
    if (err || this.changes === 0) {
      return res.redirect('/admin?error=' + encodeURIComponent('Không thể xóa ý kiến liên hệ.'));
    }
    res.redirect('/admin?success=' + encodeURIComponent('Đã xóa ý kiến liên hệ.'));
  });
});

// Duyệt yêu cầu mượn sách
router.post('/borrows/:id/accept', (req, res) => {
  const borrowId = parseInt(req.params.id, 10);

  db.get(
    `SELECT br.*, b.quantity FROM borrows br JOIN books b ON br.book_id = b.id WHERE br.id = ?`,
    [borrowId],
    (err, borrow) => {
      if (err || !borrow) {
        return res.redirect('/borrows?error=' + encodeURIComponent('Không tìm thấy yêu cầu mượn.'));
      }
      if (borrow.status !== 'pending') {
        return res.redirect('/borrows?error=' + encodeURIComponent('Yêu cầu này đã được xử lý trước đó.'));
      }
      if (borrow.quantity <= 0) {
        return res.redirect('/borrows?error=' + encodeURIComponent('Sách đã hết trong kho, không thể duyệt.'));
      }

      const dueDate = addDays(borrow.borrow_date, borrow.borrow_days);

      db.serialize(() => {
        db.run(`UPDATE books SET quantity = quantity - 1 WHERE id = ? AND quantity > 0`, [borrow.book_id]);
        db.run(
          `UPDATE borrows SET status = 'accepted', due_date = ? WHERE id = ?`,
          [dueDate, borrowId],
          (err2) => {
            if (err2) {
              return res.redirect('/borrows?error=' + encodeURIComponent('Lỗi khi duyệt yêu cầu.'));
            }
            res.redirect('/borrows?success=' + encodeURIComponent('Đã duyệt yêu cầu mượn sách.'));
          }
        );
      });
    }
  );
});

// Từ chối yêu cầu mượn sách
router.post('/borrows/:id/reject', (req, res) => {
  const borrowId = parseInt(req.params.id, 10);

  db.run(
    `UPDATE borrows SET status = 'rejected' WHERE id = ? AND status = 'pending'`,
    [borrowId],
    function (err) {
      if (err || this.changes === 0) {
        return res.redirect('/borrows?error=' + encodeURIComponent('Không thể từ chối yêu cầu này.'));
      }
      res.redirect('/borrows?success=' + encodeURIComponent('Đã từ chối yêu cầu mượn sách.'));
    }
  );
});

// Xóa phiếu mượn sách 
router.post('/borrows/:id/delete', (req, res) => {
  const borrowId = parseInt(req.params.id, 10);

  db.get(`SELECT * FROM borrows WHERE id = ?`, [borrowId], (err, borrow) => {
    if (err || !borrow) {
      return res.redirect('/borrows?error=' + encodeURIComponent('Không tìm thấy phiếu mượn.'));
    }

    db.serialize(() => {
      if (borrow.status === 'accepted') {
        db.run(`UPDATE books SET quantity = quantity + 1 WHERE id = ?`, [borrow.book_id]);
      }
      db.run(`DELETE FROM borrows WHERE id = ?`, [borrowId], (err2) => {
        if (err2) {
          return res.redirect('/borrows?error=' + encodeURIComponent('Không thể xóa phiếu mượn.'));
        }
        res.redirect('/borrows?success=' + encodeURIComponent('Đã xóa phiếu mượn sách.'));
      });
    });
  });
});

module.exports = router;
