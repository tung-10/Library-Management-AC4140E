const crypto = require('crypto');

// Lưu mật khẩu dưới dạng salt:hash trong database
function hashPassword(password) {
  const salt = crypto.randomBytes(8).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return salt + ':' + hash;
}

function checkPassword(password, saved) {
  const [salt, hash] = saved.split(':');
  return crypto.scryptSync(password, salt, 32).toString('hex') === hash;
}

module.exports = { hashPassword, checkPassword };
