// Middleware kiểm tra đăng nhập và check quyền admin

function requireLogin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login');
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).render('error', {
      title: 'Không có quyền truy cập',
      message: 'Chức năng chỉ dành cho Quản trị viên.'
    });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };