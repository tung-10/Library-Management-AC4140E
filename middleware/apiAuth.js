// API Auth middleware: tạo và kiểm tra token, phân quyền admin

const jwt = require('jsonwebtoken');

const SECRET_STRING = 'library-mobile-secret-2026';

// Tạo token 2h sau khi đăng nhập
function createToken(user) {
  const data = { id: user.id, username: user.username, role: user.role };
  return jwt.sign(data, SECRET_STRING, { expiresIn: '2h' });
}

// Kiểm tra token app gửi lên
function checkAuthorization(req, res, next) {
  const token = req.get('Authorization');

  jwt.verify(token, SECRET_STRING, (err, data) => {
    if (err) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập lại.' });
    }
    req.userInfo = data;
    next();
  });
}

// Check nếu đăng nhập là admin
function checkAdmin(req, res, next) {
  if (req.userInfo.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Chức năng chỉ dành cho Quản trị viên.' });
  }
  next();
}

module.exports = { createToken, checkAuthorization, checkAdmin };
