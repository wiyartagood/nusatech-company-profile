const express = require('express');
const path = require('path');
const fs = require('fs/promises');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

// Middleware keamanan dasar & parsing JSON
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Data Master Layanan (Simulasi Database)
const servicesData = [
  {
    id: 1,
    icon: 'globe',
    title: 'Pengembangan Web & SaaS',
    description: 'Membangun aplikasi web skalabel, cepat, dan aman menggunakan arsitektur modern berbasis JavaScript dan Cloud.'
  },
  {
    id: 2,
    icon: 'smartphone',
    title: 'Aplikasi Mobile Lintas Platform',
    description: 'Pengembangan aplikasi Android dan iOS dengan performa tinggi dan pengalaman pengguna yang intuitif.'
  },
  {
    id: 3,
    icon: 'cloud',
    title: 'Infrastruktur Cloud & DevOps',
    description: 'Migrasi cloud, otomatisasi CI/CD, dan pemantauan sistem 24/7 untuk menjamin uptime bisnis Anda.'
  }
];

// Data Master Portofolio
const projectsData = [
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

// Helper menyimpan pesan ke JSON
async function saveMessage(newMessage) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  let messages = [];
  try {
    const fileContent = await fs.readFile(MESSAGES_FILE, 'utf-8');
    messages = JSON.parse(fileContent);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
  messages.push(newMessage);
  await fs.writeFile(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

// === ROUTES API ===
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/api/services', (req, res) => {
  res.status(200).json({ success: true, data: servicesData });
});

app.get('/api/projects', (req, res) => {
  const { category } = req.query;
  const filtered = category && category !== 'Semua'
    ? projectsData.filter(p => p.category.toLowerCase() === category.toLowerCase())
    : projectsData;

  res.status(200).json({ success: true, data: filtered });
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    // Validasi Input
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Nama minimal 2 karakter.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({ success: false, error: 'Format email tidak valid.' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({ success: false, error: 'Pesan minimal 10 karakter.' });
    }

    const savedEntry = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      createdAt: new Date().toISOString()
    };

    await saveMessage(savedEntry);

    res.status(201).json({
      success: true,
      message: 'Terima kasih! Pesan Anda telah kami terima dan tim kami akan segera menghubungi Anda.',
      data: { id: savedEntry.id }
    });
  } catch (error) {
    console.error('Error saving contact:', error);
    res.status(500).json({ success: false, error: 'Terjadi kesalahan pada server.' });
  }
});

// Fallback 404 untuk endpoint API yang tidak dikenal
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint tidak ditemukan.' });
});

// Hanya jalankan server jika file dieksekusi langsung (memudahkan unit/integration testing)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server NusaTech berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
