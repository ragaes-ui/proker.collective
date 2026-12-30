require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoSanitize = require('express-mongo-sanitize');
const { createClient } = require('@supabase/supabase-js');

const Event = require('./models/Event');
const Admin = require('./models/admin');
const authAdmin = require('./middleware/authAdmin');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (req.body) mongoSanitize.sanitize(req.body);
  if (req.params) mongoSanitize.sanitize(req.params);
  next();
}); // Blokir operator NoSQL injection ($ne, $gt, dll)
app.use(express.static(path.join(__dirname, 'public')));

// Koneksi MongoDB Atlas + Seed Admin Pertama
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Atlas terhubung!');
    const adminUser = process.env.ADMIN_USER || 'admin';
    const adminPass = process.env.ADMIN_PASS || 'AdminProker123!';
    const exists = await Admin.findOne({ username: adminUser });
    if (!exists) {
      const passwordHash = await bcrypt.hash(adminPass, 10);
      await Admin.create({ username: adminUser, passwordHash });
      console.log(`Admin default dibuat: ${adminUser}`);
    }
  })
  .catch((err) => console.error('Gagal konek MongoDB:', err.message));

// Koneksi Supabase Storage
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const BUCKET = process.env.SUPABASE_BUCKET || 'posters';
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // Maks 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya file gambar yang diizinkan!'), false);
    }
  },
});

// API: Login Admin (aman dari injection + bcrypt)
app.post('/api/auth/login', async (req, res) => {
  try {
    // Paksa jadi string agar tidak bisa disisipi object query seperti { $ne: "" }
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (!username || !password) {
      return res.status(400).json({ error: 'Username dan password wajib diisi.' });
    }

    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token, username: admin.username });
  } catch (err) {
    res.status(500).json({ error: 'Terjadi kesalahan server.' });
  }
});

// API: Cek sesi token aktif
app.get('/api/auth/me', authAdmin, (req, res) => {
  res.json({ username: req.admin.username });
});
// API Admin: Ubah Username & Password
app.put('/api/auth/profile', authAdmin, async (req, res) => {
  try {
    const newUsername = String(req.body.newUsername || '').trim();
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (!currentPassword) {
      return res.status(400).json({ error: 'Password saat ini wajib diisi.' });
    }

    const admin = await Admin.findById(req.admin.id);
    if (!admin) return res.status(404).json({ error: 'Admin tidak ditemukan.' });

    const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Password saat ini salah.' });
    }

    if (newUsername && newUsername !== admin.username) {
      const taken = await Admin.findOne({ username: newUsername });
      if (taken) return res.status(400).json({ error: 'Username sudah dipakai.' });
      admin.username = newUsername;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
      }
      admin.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    await admin.save();

    // Terbitkan token baru agar sesi tidak putus saat username berubah
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ message: 'Akun berhasil diperbarui.', token, username: admin.username });
  } catch (err) {
    res.status(500).json({ error: 'Gagal memperbarui akun.' });
  }
});

// API Admin: Edit Event
app.put('/api/events/:id', authAdmin, upload.single('poster'), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'ID tidak valid' });
    }

    const existing = await Event.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event tidak ditemukan' });

    const {
      title, dateLabel, countdownTarget, venue,
      ticketUrl, description, lineupsRaw, ticketsJson, isFeatured, isComingSoon,
    } = req.body;

    let posterUrl = existing.poster;
    if (req.file) {
      // Hapus poster lama dari Supabase jika ada
      if (existing.poster && existing.poster.includes(`/${BUCKET}/`)) {
        const oldFile = existing.poster.split(`/${BUCKET}/`)[1];
        if (oldFile) await supabase.storage.from(BUCKET).remove([oldFile]);
      }

      const ext = path.extname(req.file.originalname);
      const fileName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
      posterUrl = publicData.publicUrl;
    }

    const lineups = lineupsRaw
      ? String(lineupsRaw).split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const tickets = ticketsJson ? JSON.parse(ticketsJson) : [];

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title: String(title || '').trim(),
        dateLabel: String(dateLabel || '').trim(),
        countdownTarget: String(countdownTarget || ''),
        venue: String(venue || '').trim(),
        ticketUrl: String(ticketUrl || '').trim(),
        description: String(description || ''),
        poster: posterUrl,
        lineups,
        tickets,
        isFeatured: isFeatured === 'true',
        isComingSoon: isComingSoon === 'true',
      },
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// API Publik: Ambil semua event
app.get('/api/events', async (req, res) => {
  try {
    // Blokir jika dibuka langsung dari address bar browser
    const fetchMode = req.headers['sec-fetch-mode'];
    const accept = req.headers['accept'] || '';
    if (fetchMode === 'navigate' || accept.includes('text/html')) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API Admin (Terkunci JWT): Tambah event + upload poster ke Supabase
app.post('/api/events', authAdmin, upload.single('poster'), async (req, res) => {
  try {
    const {
      title, dateLabel, countdownTarget, venue,
      ticketUrl, description, lineupsRaw, ticketsJson, isFeatured, isComingSoon,
    } = req.body;

    let posterUrl = '';
    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const fileName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(fileName, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(fileName);

      posterUrl = publicData.publicUrl;
    }

    const lineups = lineupsRaw
      ? String(lineupsRaw).split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const tickets = ticketsJson ? JSON.parse(ticketsJson) : [];

    const event = await Event.create({
      title: String(title || '').trim(),
      dateLabel: String(dateLabel || '').trim(),
      countdownTarget: String(countdownTarget || ''),
      venue: String(venue || '').trim(),
      ticketUrl: String(ticketUrl || '').trim(),
      description: String(description || ''),
      poster: posterUrl,
      lineups,
      tickets,
      isFeatured: isFeatured === 'true',
      isComingSoon: isComingSoon === 'true',
    });

    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API Admin (Terkunci JWT): Hapus event + poster Supabase
app.delete('/api/events/:id', authAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'ID tidak valid' });
    }

    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event tidak ditemukan' });

    if (event.poster && event.poster.includes(`/${BUCKET}/`)) {
      const fileName = event.poster.split(`/${BUCKET}/`)[1];
      if (fileName) await supabase.storage.from(BUCKET).remove([fileName]);
    }

    res.json({ message: 'Event berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});
// Handler 404 untuk semua route yang tidak ditemukan
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
});
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
}

module.exports = app;