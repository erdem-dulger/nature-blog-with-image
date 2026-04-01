const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const path = require('path');

require('dotenv').config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();

// Veritabanı Bağlantısı
connectDB();

/* ─── GLOBAL MIDDLEWARE ────────────────────────────────────────────────── */
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body Parser & Sanitization (Tek bir yerde, en üstte olmalı)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(mongoSanitize());

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Statik Dosyalar
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// --- Statik Dosyalar ---
// Önce değişkeni tanımlıyoruz:
const uploadsPath = path.join(__dirname, 'uploads');

// Sonra log yazdırıyoruz (Artık hata vermez):
console.log("Sistemdeki Uploads Yolu:", uploadsPath);

// En son Express'e bu yolu kullanmasını söylüyoruz:
app.use('/uploads', express.static(uploadsPath));


/* ─── DEBUG / TEST ROUTE ───────────────────────────────────────────────── */
// Bu blok sorun tespiti içindir, işin bitince silebilirsin.
app.get('/api/posts/:id', async (req, res) => {
    console.log("--- BACKEND KONTROL ---");
    console.log("Backend'e ulaşan ID:", req.params.id);

    try {
        const PostModel = mongoose.models.Post || mongoose.model('Post'); 
        const post = await PostModel.findById(req.params.id);
        
        if (!post) {
            console.warn("DİKKAT: Veritabanında bu ID bulunamadı.");
            return res.status(404).json({ message: "Gönderi yok" });
        } 
        
        console.log("BAŞARI: Gönderi bulundu!");
        res.json({ post }); 

    } catch (error) {
        console.error("VERİTABANI HATASI:", error.message);
        res.status(500).json({ error: error.message });
    }
});

/* ─── ROUTES ───────────────────────────────────────────────────────────── */
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'success', message: 'NatureLens API çalışıyor 🌿' });
});

/* ─── ERROR HANDLING ───────────────────────────────────────────────────── */
app.all('*', (req, res) => {
    res.status(404).json({ status: 'error', message: `${req.originalUrl} bulunamadı` });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🌿 Server http://localhost:${PORT} üzerinde çalışıyor.`);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ UNHANDLED REJECTION:', err.message);
    process.exit(1);
});