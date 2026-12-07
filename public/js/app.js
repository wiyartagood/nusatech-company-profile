document.addEventListener('DOMContentLoaded', () => {
  // === 1. INISIALISASI TAHUN & TEMA ===
  document.getElementById('year').textContent = new Date().getFullYear();

  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  const savedTheme = localStorage.getItem('nusatech-theme') || 'light';
  applyTheme(savedTheme);

  function applyTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('nusatech-theme', theme);
  }

  themeToggle.addEventListener('click', () => {
    const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });

  // === 2. MENU MOBILE ===
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  mobileBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      mobileBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // === HELPER KEAMANAN (Mencegah XSS) ===
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const iconMap = {
    globe: '🌐',
    smartphone: '📱',
    cloud: '☁️'
  };

  // === 3. FETCH & RENDER LAYANAN ===
  async function loadServices() {
    const container = document.getElementById('services-grid');
    try {
      const res = await fetch('/api/services');
      const result = await res.json();
      if (!result.success) throw new Error('Gagal memuat layanan');

      container.innerHTML = result.data.map(service => `
        <article class="card">
          <div class="service-icon" aria-hidden="true">${iconMap[service.icon] || '⚡'}</div>
          <h3>${escapeHTML(service.title)}</h3>
          <p>${escapeHTML(service.description)}</p>
        </article>
      `).join('');
    } catch (err) {
      container.innerHTML = '<p class="feedback-error">Gagal memuat daftar layanan. Silakan muat ulang halaman.</p>';
    }
  }

  // === 4. FETCH, FILTER & MODAL PORTOFOLIO ===
  let currentProjects = [];

  async function loadProjects(category = 'Semua') {
    const container = document.getElementById('portfolio-grid');
    try {
      const query = category !== 'Semua' ? `?category=${encodeURIComponent(category)}` : '';
      const res = await fetch(`/api/projects${query}`);
      const result = await res.json();
      if (!result.success) throw new Error('Gagal memuat portofolio');

      currentProjects = result.data;
      if (currentProjects.length === 0) {
        container.innerHTML = '<p>Belum ada proyek pada kategori ini.</p>';
        return;
      }

      container.innerHTML = currentProjects.map(project => `
        <article class="card project-card" data-id="${project.id}" tabindex="0" role="button" aria-label="Lihat detail ${escapeHTML(project.title)}">
          <div class="project-banner" style="background: ${escapeHTML(project.gradient)}">
            <span class="project-cat-tag">${escapeHTML(project.category)}</span>
          </div>
          <div class="project-body">
            <span class="project-client">${escapeHTML(project.client)} • ${escapeHTML(project.year)}</span>
            <h3>${escapeHTML(project.title)}</h3>
            <p>${escapeHTML(project.summary)}</p>
            <span class="project-link">Lihat Detail &rarr;</span>
          </div>
        </article>
      `).join('');
    } catch (err) {
      container.innerHTML = '<p class="feedback-error">Gagal memuat data portofolio.</p>';
    }
  }

  // Event Filter Kategori
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadProjects(btn.dataset.category);
    });
  });

  // Event Modal Detail Proyek
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  function openProjectModal(projectId) {
    const project = currentProjects.find(p => p.id === Number(projectId));
    if (!project) return;

    document.getElementById('modal-category').textContent = project.category;
    document.getElementById('modal-title').textContent = project.title;
    document.getElementById('modal-meta').textContent = `${project.client} (${project.year})`;
    document.getElementById('modal-summary').textContent = project.summary;
    document.getElementById('modal-tech').innerHTML = project.techStack
      .map(tech => `<span class="tech-tag">${escapeHTML(tech)}</span>`)
      .join('');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('portfolio-grid').addEventListener('click', (e) => {
    const card = e.target.closest('.project-card');
    if (card) openProjectModal(card.dataset.id);
  });

  document.getElementById('portfolio-grid').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.project-card');
      if (card) {
        e.preventDefault();
        openProjectModal(card.dataset.id);
      }
    }
  });

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // === 5. FORM KONTAK ===
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const feedbackEl = document.getElementById('form-feedback');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedbackEl.textContent = '';
    feedbackEl.className = 'form-feedback';

    const payload = {
      name: contactForm.name.value.trim(),
      email: contactForm.email.value.trim(),
      message: contactForm.message.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Terjadi kesalahan saat mengirim pesan.');
      }

      feedbackEl.textContent = result.message;
      feedbackEl.classList.add('feedback-success');
      contactForm.reset();
    } catch (err) {
      feedbackEl.textContent = err.message;
      feedbackEl.classList.add('feedback-error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirim Pesan';
    }
  });

  // === 6. ANIMASI SCROLL REVEAL ===
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Jalankan pemuatan data awal
  loadServices();
  loadProjects();
});
