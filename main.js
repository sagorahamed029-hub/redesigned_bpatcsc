/* ================================================================
   BPATC School & College — Shared JavaScript
   ================================================================ */

// ===================== NAVBAR SCROLL SHADOW =====================
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ===================== MOBILE MENU =====================
function initMobileMenu() {
  const toggle = document.querySelector('.navbar__toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const overlay = document.querySelector('.mobile-overlay');
  const closeBtn = document.querySelector('.mobile-nav__close');

  if (!toggle || !mobileNav) return;

  function openMenu() {
    mobileNav.classList.add('active');
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileNav.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);

  // Collapsible submenus in mobile
  const submenuToggles = document.querySelectorAll('.mobile-nav__submenu-toggle');
  submenuToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const submenu = btn.nextElementSibling;
      if (submenu) {
        submenu.classList.toggle('active');
        btn.classList.toggle('open');
      }
    });
  });
}

// ===================== HERO CAROUSEL =====================
function initHeroCarousel() {
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  if (slides.length === 0) return;

  let current = 0;
  let interval;

  function showSlide(index) {
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    slides[index].classList.add('active');
    if (dots[index]) dots[index].classList.add('active');
    current = index;
  }

  function nextSlide() {
    showSlide((current + 1) % slides.length);
  }

  function startAutoplay() {
    interval = setInterval(nextSlide, 5000);
  }

  function stopAutoplay() {
    clearInterval(interval);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      stopAutoplay();
      showSlide(i);
      startAutoplay();
    });
  });

  showSlide(0);
  startAutoplay();
}

// ===================== NOTICE TICKER =====================
async function initNoticeTicker() {
  const tickerContent = document.querySelector('.notice-ticker__content');
  if (!tickerContent) return;

  const fallback = '🎓 Welcome to BPATC School & College — Your gateway to quality education. &nbsp;&nbsp;&nbsp; 📚 শিক্ষা, শৃঙ্খলা, শান্তি ও সমৃদ্ধি &nbsp;&nbsp;&nbsp; 🎓 EIIN: 108461 | College Code: 1953';

  try {
    const response = await fetch('https://easyaccount-bpatcsc.easytechsolution.org/api-bpatcsc-scroll-news.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        tickerContent.innerHTML = data.map(item => {
          const text = item[0] || item.text || '';
          const link = item[1] || item.link || '#';
          return `<a href="${link}" target="_blank">${text}</a>`;
        }).join(' &nbsp;&nbsp; 📌 &nbsp;&nbsp; ');
        return;
      }
    }
  } catch (e) {
    // API failed, use fallback
  }

  tickerContent.innerHTML = fallback;
}

// ===================== STATS COUNTER =====================
function initStatsCounter() {
  const statsNumbers = document.querySelectorAll('.stats-bar__number[data-target]');
  if (statsNumbers.length === 0) return;

  const animateCount = (el) => {
    const target = parseInt(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1500;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statsNumbers.forEach(el => observer.observe(el));
}

// ===================== SCROLL FADE-IN =====================
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in');
  if (elements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));
}

// ===================== TABS =====================
function initTabs() {
  const tabContainers = document.querySelectorAll('.tabs');
  tabContainers.forEach(container => {
    const tabs = container.querySelectorAll('.tabs__tab');
    const panels = container.querySelectorAll('.tabs__panel');

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        if (panels[index]) panels[index].classList.add('active');
      });
    });
  });
}

// ===================== NOTICE BOARD SEARCH & PAGINATION =====================
function initNoticeBoard() {
  const searchInput = document.getElementById('notice-search');
  const noticeItems = document.querySelectorAll('.notice-board-item');
  const paginationContainer = document.querySelector('.pagination');
  if (!searchInput || noticeItems.length === 0) return;

  const itemsPerPage = 10;
  let currentPage = 1;
  let filteredItems = Array.from(noticeItems);

  function filterNotices() {
    const query = searchInput.value.toLowerCase();
    filteredItems = Array.from(noticeItems).filter(item => {
      const title = item.querySelector('.notice-item__title');
      return title && title.textContent.toLowerCase().includes(query);
    });
    currentPage = 1;
    renderPage();
  }

  function renderPage() {
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    // Hide all, show filtered
    noticeItems.forEach(item => item.style.display = 'none');
    filteredItems.slice(start, end).forEach(item => item.style.display = '');

    // Render pagination
    if (paginationContainer) {
      let html = '';
      html += `<button class="pagination__btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>&laquo; Previous</button>`;
      for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
          html += `<button class="pagination__btn active">${i}</button>`;
        } else if (i <= 3 || i > totalPages - 2 || Math.abs(i - currentPage) <= 1) {
          html += `<button class="pagination__btn" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === 4 || i === totalPages - 2) {
          html += `<span style="color: var(--text-tertiary);">...</span>`;
        }
      }
      html += `<button class="pagination__btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}>Next &raquo;</button>`;
      paginationContainer.innerHTML = html;
    }
  }

  window.goToPage = function(page) {
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderPage();
    window.scrollTo({ top: document.querySelector('.notice-board-item')?.offsetTop - 120 || 0, behavior: 'smooth' });
  };

  searchInput.addEventListener('input', filterNotices);
  renderPage();
}

// ===================== CONTACT FORM =====================
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value;
    const email = form.querySelector('[name="email"]')?.value;
    const phone = form.querySelector('[name="phone"]')?.value;
    const message = form.querySelector('[name="message"]')?.value;

    if (!name || !email || !message) {
      alert('Please fill in all required fields.');
      return;
    }

    // Show success message
    const successDiv = document.createElement('div');
    successDiv.className = 'card card--gold-border';
    successDiv.style.marginTop = '16px';
    successDiv.innerHTML = `
      <p style="color: var(--success); font-weight: 600; margin-bottom: 4px;">✓ Message Sent Successfully!</p>
      <p style="margin-bottom: 0; font-size: 0.875rem; color: var(--text-secondary);">Thank you, ${name}. We'll get back to you at ${email} soon.</p>
    `;
    form.parentNode.insertBefore(successDiv, form.nextSibling);
    form.reset();

    setTimeout(() => successDiv.remove(), 8000);
  });
}

// ===================== INIT ALL =====================
document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initHeroCarousel();
  initNoticeTicker();
  initStatsCounter();
  initFadeIn();
  initTabs();
  initNoticeBoard();
  initContactForm();
});
