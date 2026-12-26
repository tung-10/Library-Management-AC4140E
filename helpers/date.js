const ONE_DAY = 24 * 60 * 60 * 1000;

// Đổi Date thành dạng YYYY-MM-DD
function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function today() {
  return formatDate(new Date());
}

function addDays(dateText, days) {
  const date = new Date(dateText + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

// Tính số ngày còn lại đến due date
function daysLeft(dueDate) {
  const due = new Date(dueDate + 'T00:00:00');
  const now = new Date(today() + 'T00:00:00');
  return Math.round((due - now) / ONE_DAY);
}

module.exports = { today, addDays, daysLeft };
