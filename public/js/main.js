window.onload = function () {
  // Menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');

  menuToggle.addEventListener('click', () => {
    mainNav.classList.toggle('active');
  });

  // Tìm kiếm và lọc sách
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const statusFilter = document.getElementById('status-filter');
  const bookCards = document.querySelectorAll('.book-card');

  function filterBooks() {
    const keyword = searchInput.value.toLowerCase().trim();
    const category = categoryFilter.value;
    const status = statusFilter.value;

    bookCards.forEach((card) => {
      const matchKeyword = card.dataset.title.includes(keyword) || card.dataset.author.includes(keyword);
      const matchCategory = category === 'all' || card.dataset.category === category;
      const matchStatus = status === 'all' || card.dataset.status === status;

      card.style.display = matchKeyword && matchCategory && matchStatus ? 'flex' : 'none';
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterBooks);
    categoryFilter.addEventListener('change', filterBooks);
    statusFilter.addEventListener('change', filterBooks);
  }

  // Pop up quảng cáo sau 1'
  const popup = document.getElementById('ad-popup-overlay');
  const popupClose = document.getElementById('ad-popup-close');

  if (popup) {
    setTimeout(() => {
      popup.style.display = 'flex';
    }, 60000);

    popupClose.addEventListener('click', () => {
      popup.style.display = 'none';
      document.cookie = 'popup_closed=1; max-age=2592000; path=/';
    });
  }
};
