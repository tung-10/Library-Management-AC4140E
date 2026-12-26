const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'library.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Lỗi kết nối cơ sở dữ liệu:', err.message);
  } else {
    console.log('Đã kết nối SQLite tại:', dbPath);
  }
});

db.serialize(() => {
  db.run(`PRAGMA foreign_keys = ON`);

  // User table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT,
      role TEXT NOT NULL CHECK(role IN ('admin', 'user'))
    )
  `);

  // Books table
  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL,
      publisher TEXT,
      year INTEGER DEFAULT 2026,
      quantity INTEGER DEFAULT 10,
      description TEXT,
      cover_image TEXT DEFAULT '/images/books/default.jpg',
      is_featured INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // Comments table
  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    )
  `);

  // Contacts table
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // Views table
  db.run(`
    CREATE TABLE IF NOT EXISTS site_stats (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      total_views INTEGER DEFAULT 0
    )
  `);

  // Borrows table
  db.run(`
    CREATE TABLE IF NOT EXISTS borrows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      book_id INTEGER NOT NULL,
      borrower_name TEXT NOT NULL,
      borrower_email TEXT NOT NULL,
      borrow_date TEXT NOT NULL,
      borrow_days INTEGER NOT NULL DEFAULT 14,
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
      note TEXT,
      created_at DATETIME DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
    )
  `);

  // Nạp dữ liệu mẫu trong lần đầu
  db.get(`SELECT COUNT(*) AS count FROM users`, (err, row) => {
    if (err || row.count > 0) return;

    const sql = fs.readFileSync(path.join(__dirname, 'sample-data.sql'), 'utf8');
    db.exec(sql, (err2) => {
      if (err2) console.error('Lỗi nạp dữ liệu mẫu:', err2.message);
      else console.log('Đã nạp dữ liệu mẫu.');
    });
  });
});

module.exports = db;
