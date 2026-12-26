const express = require('express');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const db = require('./database');

const indexRoutes = require('./routes/index');
const bookRoutes = require('./routes/books');
const aboutRoutes = require('./routes/about');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const borrowRoutes = require('./routes/borrows');
const apiRoutes = require('./routes/api');
const apiBorrowRoutes = require('./routes/api-borrows');
const apiAdminRoutes = require('./routes/api-admin');

const app = express();
const PORT = 3000;

app.use(cors());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Session 2h
app.use(
  session({
    secret: 'library-management-secret-2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 2 }
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.popupClosed = req.cookies.popup_closed === '1';
  next();
});

// Đếm lượt xem toàn website
app.use((req, res, next) => {
  const isPage = !req.path.startsWith('/api') && !req.path.startsWith('/admin') && !req.path.includes('.');
  if (req.method === 'GET' && isPage) {
    db.run(`UPDATE site_stats SET total_views = total_views + 1 WHERE id = 1`);
  }
  next();
});

app.use('/', indexRoutes);
app.use('/books', bookRoutes);
app.use('/about', aboutRoutes);
app.use('/borrows', borrowRoutes);
app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);
app.use('/api/borrows', apiBorrowRoutes);
app.use('/api/admin', apiAdminRoutes);

app.use((req, res) => {
  res.status(404).render('404', { title: 'Không tìm thấy trang', user: req.session.user || null });
});

// Xử lý lỗi
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', {
    title: 'Lỗi hệ thống',
    message: 'Đã xảy ra lỗi trên máy chủ. Vui lòng thử lại sau.',
    user: req.session.user || null
  });
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
