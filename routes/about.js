const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  res.render('about', {
    title: 'Giới thiệu & Liên hệ',
    success: null,
    error: null
  });
});

router.post('/', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.render('about', {
      title: 'Giới thiệu & Liên hệ',
      success: null,
      error: 'Vui lòng nhập đầy đủ Họ tên, Email và Nội dung liên hệ.'
    });
  }

  db.run(
    `INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)`,
    [name.trim(), email.trim(), (subject || '').trim(), message.trim()],
    (err) => {
      if (err) {
        return res.render('about', {
          title: 'Giới thiệu & Liên hệ',
          success: null,
          error: 'Không thể gửi liên hệ. Vui lòng thử lại.'
        });
      }
      res.render('about', {
        title: 'Giới thiệu & Liên hệ',
        success: 'Cảm ơn bạn! Ý kiến liên hệ đã được gửi thành công.',
        error: null
      });
    }
  );
});

module.exports = router;