const express = require('express');
const router = express.Router();
const db = require('../database');
const { hashPassword, checkPassword } = require('../helpers/password');

// Đăng nhập
router.get('/login', (req, res) => {
  if (req.session.user) {
    return req.session.user.role === 'admin'
      ? res.redirect('/admin')
      : res.redirect('/');
  }
  res.render('login', {
    title: 'Đăng nhập Hệ thống',
    error: null,
    success: req.query.success || null
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('login', {
      title: 'Đăng nhập Hệ thống',
      error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.',
      success: null
    });
  }

  db.get(
    `SELECT * FROM users WHERE username = ?`,
    [username.trim()],
    (err, user) => {
      if (err) {
        return res.render('login', {
          title: 'Đăng nhập Hệ thống',
          error: 'Lỗi truy vấn cơ sở dữ liệu.',
          success: null
        });
      }
      if (!user || !checkPassword(password, user.password)) {
        return res.render('login', {
          title: 'Đăng nhập Hệ thống',
          error: 'Tên đăng nhập hoặc mật khẩu không đúng.',
          success: null
        });
      }

      req.session.user = {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role
      };
      if (user.role === 'admin') {
        return res.redirect('/admin');
      }
      return res.redirect('/');
    }
  );
});

// Đăng ký tài khoản
router.get('/register', (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  res.render('register', {
    title: 'Đăng ký tài khoản',
    error: null
  });
});

router.post('/register', (req, res) => {
  const { full_name, username, password, confirm_password } = req.body;

  if (!full_name || !username || !password || !confirm_password) {
    return res.render('register', {
      title: 'Đăng ký tài khoản',
      error: 'Vui lòng điền đầy đủ tất cả các thông tin.'
    });
  }

  if (password.length < 6) {
    return res.render('register', {
      title: 'Đăng ký tài khoản',
      error: 'Mật khẩu phải có ít nhất 6 ký tự.'
    });
  }

  if (password !== confirm_password) {
    return res.render('register', {
      title: 'Đăng ký tài khoản',
      error: 'Mật khẩu xác nhận không khớp.'
    });
  }

  const cleanUsername = username.trim();
  const cleanFullName = full_name.trim();

  // Kiểm tra tên đăng nhập đã tồn tại chưa
  db.get(`SELECT id FROM users WHERE username = ?`, [cleanUsername], (err, existingUser) => {
    if (err) {
      return res.render('register', {
        title: 'Đăng ký tài khoản',
        error: 'Lỗi hệ thống khi kiểm tra tài khoản.'
      });
    }

    if (existingUser) {
      return res.render('register', {
        title: 'Đăng ký tài khoản',
        error: 'Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác.'
      });
    }

    // Thêm tài khoản mới vào bảng users
    db.run(
      `INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, 'user')`,
      [cleanUsername, hashPassword(password), cleanFullName],
      (err2) => {
        if (err2) {
          return res.render('register', {
            title: 'Đăng ký tài khoản',
            error: 'Không thể tạo tài khoản. Vui lòng thử lại.'
          });
        }
        res.redirect('/login?success=' + encodeURIComponent('Đăng ký thành công! Hãy đăng nhập.'));
      }
    );
  });
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;