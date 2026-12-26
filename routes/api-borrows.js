const express = require('express');
const router = express.Router();
const db = require('../database');
const { checkAuthorization, checkAdmin } = require('../middleware/apiAuth');
const { today, addDays, daysLeft } = require('../helpers/date');

router.use(checkAuthorization);

// Danh sách phiếu mượn
router.get('/', (req, res) => {
  const isAdmin = req.userInfo.role === 'admin';

  const sql = `
    SELECT br.*, b.title AS book_title, u.username
    FROM borrows br
    JOIN books b ON br.book_id = b.id
    JOIN users u ON br.user_id = u.id
    ${isAdmin ? '' : 'WHERE br.user_id = ?'}
    ORDER BY br.id DESC`;

  db.all(sql, isAdmin ? [] : [req.userInfo.id], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });

    rows.forEach((row) => {
      if (row.status === 'accepted') row.remainingDays = daysLeft(row.due_date);
    });
    res.json({ success: true, data: rows });
  });
});

// Gửi yêu cầu mượn sách
router.post('/', (req, res) => {
  const { book_id, name, email, borrow_date, borrow_days, note } = req.body;

  if (!book_id || !name || !email || !borrow_date) {
    return res.status(400).json({ success: false, message: 'Vui lòng điền đầy đủ thông tin mượn sách.' });
  }

  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(borrow_date) && addDays(borrow_date, 0) === borrow_date;
  if (!validDate || borrow_date < today()) {
    return res.status(400).json({ success: false, message: 'Ngày mượn phải có dạng YYYY-MM-DD và không ở trong quá khứ.' });
  }

  const days = Math.min(30, Math.max(1, parseInt(borrow_days, 10) || 14));

  db.get(`SELECT id, quantity FROM books WHERE id = ?`, [book_id], (err, book) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    if (!book) return res.status(404).json({ success: false, message: 'Không tìm thấy sách.' });
    if (book.quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Sách hiện đã hết, không thể đặt mượn.' });
    }

    db.run(
      `INSERT INTO borrows (user_id, book_id, borrower_name, borrower_email, borrow_date, borrow_days, status, note)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [req.userInfo.id, book.id, name.trim(), email.trim(), borrow_date, days, (note || '').trim()],
      (err2) => {
        if (err2) return res.status(500).json({ success: false, message: 'Không thể gửi yêu cầu mượn sách.' });
        res.status(201).json({ success: true, message: 'Đã gửi yêu cầu mượn sách, vui lòng chờ duyệt.' });
      }
    );
  });
});

// Admin duyệt, tính hạn trả và giảm số lượng sách
router.put('/:id/accept', checkAdmin, (req, res) => {
  db.get(
    `SELECT br.*, b.quantity FROM borrows br JOIN books b ON br.book_id = b.id WHERE br.id = ?`,
    [req.params.id],
    (err, borrow) => {
      if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
      if (!borrow || borrow.status !== 'pending') {
        return res.status(400).json({ success: false, message: 'Phiếu không tồn tại hoặc đã được xử lý.' });
      }
      if (borrow.quantity <= 0) {
        return res.status(400).json({ success: false, message: 'Sách đã hết, không thể duyệt.' });
      }

      const dueDate = addDays(borrow.borrow_date, borrow.borrow_days);

      db.serialize(() => {
        db.run(`UPDATE books SET quantity = quantity - 1 WHERE id = ?`, [borrow.book_id]);
        db.run(`UPDATE borrows SET status = 'accepted', due_date = ? WHERE id = ?`, [dueDate, borrow.id], (err2) => {
          if (err2) return res.status(500).json({ success: false, message: 'Không thể duyệt phiếu.' });
          res.json({ success: true, message: 'Đã duyệt yêu cầu mượn sách.' });
        });
      });
    }
  );
});

// Admin từ chối phiếu
router.put('/:id/reject', checkAdmin, (req, res) => {
  db.run(
    `UPDATE borrows SET status = 'rejected' WHERE id = ? AND status = 'pending'`,
    [req.params.id],
    function (err) {
      if (err || this.changes === 0) {
        return res.status(400).json({ success: false, message: 'Không thể từ chối phiếu này.' });
      }
      res.json({ success: true, message: 'Đã từ chối yêu cầu mượn sách.' });
    }
  );
});

// Xóa phiếu
router.delete('/:id', (req, res) => {
  db.get(`SELECT * FROM borrows WHERE id = ?`, [req.params.id], (err, borrow) => {
    if (err) return res.status(500).json({ success: false, message: 'Lỗi server.' });
    if (!borrow) return res.status(404).json({ success: false, message: 'Không tìm thấy phiếu mượn.' });

    const isAdmin = req.userInfo.role === 'admin';
    const isOwnRejected = borrow.user_id === req.userInfo.id && borrow.status === 'rejected';
    if (!isAdmin && !isOwnRejected) {
      return res.status(403).json({ success: false, message: 'Bạn chỉ có thể xóa phiếu của mình đã bị từ chối.' });
    }

    db.serialize(() => {
      if (borrow.status === 'accepted') {
        db.run(`UPDATE books SET quantity = quantity + 1 WHERE id = ?`, [borrow.book_id]);
      }
      db.run(`DELETE FROM borrows WHERE id = ?`, [borrow.id], (err2) => {
        if (err2) return res.status(500).json({ success: false, message: 'Không thể xóa phiếu mượn.' });
        res.json({ success: true, message: 'Đã xóa phiếu mượn.' });
      });
    });
  });
});

module.exports = router;
