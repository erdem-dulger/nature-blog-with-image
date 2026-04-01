# 🌿 NatureLens — Doğa Fotoğrafçılığı Blogu

NatureLens, doğa aşıkları ve fotoğrafçılar için tutkuyla geliştirilmiş modern bir full-stack blog platformudur. Fotoğrafların hikayelerini paylaştığı, estetik ve performansın ön planda olduğu bir deneyim sunar.

## 🚀 Öne Çıkan Özellikler

- **Modern Tasarım**: Glassmorphism ve doğadan ilham alan renk paleti ile premium kullanıcı deneyimi.
- **Hızlı Yükleme**: React Lazy Loading ve Skeleton Screens ile kesintisiz performans.
- **Güvenli Auth**: JWT (JSON Web Token) tabanlı oturum yönetimi ve bcrypt şifreleme.
- **Görsel Yönetimi**: Multer ile sunucu taraflı görsel yükleme ve optimizasyon.
- **Responsive**: Mobil, tablet ve desktop için tamamen uyumlu grid yapısı.

## 🛠️ Teknoloji Yığını

- **Frontend**: React + Vite, Context API, CSS3 Modules
- **Backend**: Node.js + Express.js
- **Veritabanı**: MongoDB (Mongoose)
- **Güvenlik**: Helmet, CORS, Express Rate Limit, Mongo Sanitize

## 📦 Kurulum ve Çalıştırma

Proje hem istemci hem de sunucu tarafını kolayca yönetebilmeniz için kök dizinde merkezi scriptler içerir.

### 1. Hazırlık
`.env` dosyalarını oluşturun (template için `.env.example` dosyalarına bakın).

### 2. Bağımlılıkları Kurun
```bash
npm run install:all
```

### 3. Geliştirme Ortamında Çalıştırın
```bash
npm run dev
```
Bu komut hem frontend'i hem de backend'i aynı anda başlatır.

### 4. Yayına Hazırlık (Production)
```bash
# Frontend build al
npm run build:client

# Sunucuyu başlat (NODE_ENV=production set edin)
npm start
```

## 📂 Proje Yapısı

- `/client`: React frontend kodu
- `/server`: Node.js/Express backend API kodu
- `/uploads`: Kullanıcılar tarafından yüklenen görseller

## 📝 Lisans
Bu proje eğitim amaçlıdır.
