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

  // === 3. FETCH & RENDER LAYANAN (Dengan Fallback untuk GitHub Pages) ===
  const fallbackServices = [
    {
      icon: 'globe',
      title: 'Pengembangan Web & SaaS',
      description: 'Membangun aplikasi web skalabel, cepat, dan aman menggunakan arsitektur modern berbasis JavaScript dan Cloud.'
    },
    {
      icon: 'smartphone',
      title: 'Aplikasi Mobile Lintas Platform',
      description: 'Pengembangan aplikasi Android dan iOS dengan performa tinggi dan pengalaman pengguna yang intuitif.'
    },
    {
      icon: 'cloud',
      title: 'Infrastruktur Cloud & DevOps',
      description: 'Migrasi cloud, otomatisasi CI/CD, dan pemantauan sistem 24/7 untuk menjamin uptime bisnis Anda.'
    }
  ];

  function renderServices(list) {
    const container = document.getElementById('services-grid');
    container.innerHTML = list.map(service => `
      <article class="card">
        <div class="service-icon" aria-hidden="true">${iconMap[service.icon] || '⚡'}</div>
        <h3>${escapeHTML(service.title)}</h3>
        <p>${escapeHTML(service.description)}</p>
      </article>
    `).join('');
  }

  async function loadServices() {
    try {
      const res = await fetch('/api/services');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Backend tidak tersedia');
      }
      const result = await res.json();
      if (!result.success) throw new Error('Gagal memuat layanan');
      renderServices(result.data);
    } catch {
      // Otomatis menggunakan data lokal saat dibuka di GitHub Pages
      renderServices(fallbackServices);
    }
  }

  // === 4. FETCH, FILTER & MODAL PORTOFOLIO (Dengan Fallback untuk GitHub Pages) ===
  const fallbackProjects = [
    {
      id: 101,
      title: 'FinPay Enterprise Dashboard',
      category: 'Web App',
      client: 'PT Finansial Nusantara',
      year: '2025',
      summary: 'Sistem manajemen transaksi keuangan real-time yang memproses 50.000+ transaksi per hari.',
      techStack: ['Node.js', 'React', 'PostgreSQL', 'Redis'],
      gradient: 'linear-gradient(135deg, #2563EB, #0EA5E9)'
    },
    {
      id: 102,
      title: 'MedikaCare Mobile',
      category: 'Mobile',
      client: 'RS Sehat Sentosa',
      year: '2025',
      summary: 'Aplikasi telemedisin dan antrean digital pasien terintegrasi dengan sistem rekam medis rumah sakit.',
      techStack: ['React Native', 'Express.js', 'Socket.io'],
      gradient: 'linear-gradient(135deg, #059669, #10B981)'
    },
    {
      id: 103,
      title: 'LogiTrack Cloud Migration',
      category: 'Cloud',
      client: 'Kargo Cepat Indonesia',
      year: '2026',
      summary: 'Modernisasi arsitektur monolitik menjadi microservices berbasis kontainer dengan efisiensi biaya 40%.',
      techStack: ['Docker', 'Kubernetes', 'Node.js', 'AWS'],
      gradient: 'linear-gradient(135deg, #7C3AED, #EC4899)'
    },
    {
      id: 104,
      title: 'EduLearn LMS Platform',
      category: 'Web App',
      client: 'Yayasan Cerdas Bangsa',
      year: '2026',
      summary: 'Platform pembelajaran daring interaktif dengan sistem kuis otomatis dan analitik perkembangan siswa.',
      techStack: ['JavaScript', 'Node.js', 'MongoDB'],
      gradient: 'linear-gradient(135deg, #EA580C, #F59E0B)'
    }
  ];

  let currentProjects = [];

  async function loadProjects(category = 'Semua') {
    const container = document.getElementById('portfolio-grid');
    let projects = [];

    try {
      const query = category !== 'Semua' ? `?category=${encodeURIComponent(category)}` : '';
      const res = await fetch(`/api/projects${query}`);
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Backend tidak tersedia');
      }
      const result = await res.json();
      if (!result.success) throw new Error('Gagal memuat portofolio');
      projects = result.data;
    } catch {
      // Otomatis memfilter data lokal saat dibuka di GitHub Pages
      projects = category && category !== 'Semua'
        ? fallbackProjects.filter(p => p.category.toLowerCase() === category.toLowerCase())
        : fallbackProjects;
    }

    currentProjects = projects;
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

    // Validasi sederhana di sisi Frontend
    if (payload.name.length < 2) {
      feedbackEl.textContent = 'Nama minimal 2 karakter.';
      feedbackEl.classList.add('feedback-error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      feedbackEl.textContent = 'Format email tidak valid.';
      feedbackEl.classList.add('feedback-error');
      return;
    }
    if (payload.message.length < 10) {
      feedbackEl.textContent = 'Pesan minimal 10 karakter.';
      feedbackEl.classList.add('feedback-error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const contentType = res.headers.get('content-type') || '';

      // Jika berjalan di hosting statis (GitHub Pages) yang tidak punya backend Node.js
      if (!contentType.includes('application/json')) {
        feedbackEl.textContent = `Mode Demo Statis: Terima kasih ${payload.name}, pesan Anda valid! (Untuk penyimpanan ke database, jalankan via server Node.js).`;
        feedbackEl.classList.add('feedback-success');
        contactForm.reset();
        return;
      }

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'Terjadi kesalahan saat mengirim pesan.');
      }

      feedbackEl.textContent = result.message;
      feedbackEl.classList.add('feedback-success');
      contactForm.reset();
    } catch (err) {
      feedbackEl.textContent = err.message || 'Gagal menghubungi server.';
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
