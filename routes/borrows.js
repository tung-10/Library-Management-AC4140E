const express = require('express');
const router = express.Router();
const db = require('../database');
const { requireLogin } = require('../middleware/auth');
const { today, daysLeft } = require('../helpers/date');

router.get('/', requireLogin, (req, res) => {
  const currentUser = req.session.user;
  const isAdmin = currentUser.role === 'admin';

  const sql = isAdmin
    ? `SELECT br.*, b.title AS book_title, b.code AS book_code, b.quantity AS book_quantity, u.username
       FROM borrows br
       JOIN books b ON br.book_id = b.id
       JOIN users u ON br.user_id = u.id
       ORDER BY br.created_at DESC`
    : `SELECT br.*, b.title AS book_title, b.code AS book_code, b.quantity AS book_quantity
       FROM borrows br
       JOIN books b ON br.book_id = b.id
       WHERE br.user_id = ?
       ORDER BY br.created_at DESC`;

  const params = isAdmin ? [] : [currentUser.id];

  db.all(sql, params, (err, rows) => {
    if (err) {
      return res.status(500).render('error', {
        title: 'Lỗi',
        message: 'Không thể tải danh sách mượn sách.'
      });
    }

    // Phiếu đã duyệt thì tính thêm số ngày còn lại
    rows.forEach((row) => {
      if (row.status === 'accepted') row.remainingDays = daysLeft(row.due_date);
    });

    res.render('borrows', {
      title: 'Quản lý Mượn sách',
      borrows: rows,
      isAdmin,
      success: req.query.success || null,
      error: req.query.error || null
    });
  });
});

// User gửi yêu cầu mượn sách từ trang chi tiết sách
router.post('/', requireLogin, (req, res) => {
  const { book_id, book_code, borrower_name, borrower_email, borrow_date, borrow_days, note } = req.body;
  const backCode = book_code || book_id;

  if (!book_id || !borrower_name || !borrower_email || !borrow_date) {
    return res.redirect(`/books/${backCode}?error=${encodeURIComponent('Vui lòng điền đầy đủ thông tin mượn sách.')}`);
  }

  if (borrow_date < today()) {
    return res.redirect(`/books/${backCode}?error=${encodeURIComponent('Ngày mượn không được ở trong quá khứ.')}`);
  }

  const days = Math.min(30, Math.max(1, parseInt(borrow_days, 10) || 14));

  db.get(`SELECT id, code, quantity FROM books WHERE id = ?`, [book_id], (err, book) => {
    if (err || !book) {
      return res.redirect(`/?error=${encodeURIComponent('Không tìm thấy sách.')}`);
    }

    if (book.quantity <= 0) {
      return res.redirect(`/books/${book.code || book.id}?error=${encodeURIComponent('Sách hiện đã hết, không thể đặt mượn.')}`);
    }

    db.run(
      `INSERT INTO borrows (user_id, book_id, borrower_name, borrower_email, borrow_date, borrow_days, status, note)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        req.session.user.id,
        book.id,
        borrower_name.trim(),
        borrower_email.trim(),
        borrow_date.trim(),
        days,
        (note || '').trim()
      ],
      (err2) => {
        if (err2) {
          return res.redirect(`/books/${book.code || book.id}?error=${encodeURIComponent('Không thể gửi yêu cầu mượn sách.')}`);
        }
        res.redirect('/borrows?success=' + encodeURIComponent('Đã gửi yêu cầu mượn sách! Vui lòng chờ thủ thư duyệt.'));
      }
    );
  });
});

// User xóa phiếu bị từ chối
router.post('/:id/delete', requireLogin, (req, res) => {
  const borrowId = parseInt(req.params.id, 10);
  const currentUser = req.session.user;

  if (isNaN(borrowId)) {
    return res.redirect('/borrows?error=' + encodeURIComponent('ID không hợp lệ.'));
  }

  db.get(`SELECT * FROM borrows WHERE id = ? AND user_id = ?`, [borrowId, currentUser.id], (err, borrow) => {
    if (err || !borrow) {
      return res.redirect('/borrows?error=' + encodeURIComponent('Không tìm thấy yêu cầu mượn sách.'));
    }

    if (borrow.status !== 'rejected') {
      return res.redirect('/borrows?error=' + encodeURIComponent('Bạn chỉ có thể xóa các yêu cầu đã bị từ chối.'));
    }

    db.run(`DELETE FROM borrows WHERE id = ? AND user_id = ?`, [borrowId, currentUser.id], (err2) => {
      if (err2) {
        return res.redirect('/borrows?error=' + encodeURIComponent('Không thể xóa yêu cầu.'));
      }
      res.redirect('/borrows?success=' + encodeURIComponent('Đã xóa yêu cầu bị từ chối.'));
    });
  });
});

module.exports = router;
