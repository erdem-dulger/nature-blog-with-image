/* ==========================================================================
   Multer Upload Configuration — Dosya Yükleme Ayarları
   ==========================================================================
   Multer, Node.js için multipart/form-data (dosya yükleme) middleware'idir.
   
   NEDEN MULTER?
   HTML form'larında enctype="multipart/form-data" ile gönderilen
   dosyalar, express.json() tarafından parse edilemez. Multer bu
   özel format'ı okur, dosyayı kaydeder ve bilgileri req.file'a ekler.
   
   DEPOLAMA STRATEJISİ:
   diskStorage: Dosyaları sunucu diskine kaydeder.
   Alternatifler:
   - memoryStorage: RAM'de tutar (cloud upload öncesi işleme için)
   - S3/CloudStorage: Doğrudan bulut hizmetine yükler (production)
   
   Bu projede diskStorage kullanıyoruz — geliştirme aşamasında
   en basit ve debug'ı en kolay olan yöntemdir. Production'da
   S3 veya CloudStorage'a geçiş yapılmalıdır.
   ========================================================================== */

const multer = require('multer');
const path = require('path');

/* ═══════════════════════════════════════════════════════════════════════════
   DISK STORAGE CONFIGURATION
   ═══════════════════════════════════════════════════════════════════════════ */

const storage = multer.diskStorage({
    /*
     * destination — Dosyanın kaydedileceği dizin.
     * cb (callback): cb(error, destinationPath)
     * null: Hata yok anlamına gelir.
     * 
     * uploads/ dizini server root'unda olmalıdır.
     * server.js'teki express.static() ile bu dizin
     * statik dosya olarak servis edilir.
     */
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },

    /*
     * filename — Kaydedilen dosyanın adı.
     * Format: post-<timestamp>-<random>.<extension>
     * 
     * Neden özgün isim?
     * - Aynı isimli dosyaların üst üste yazmasını engeller
     * - Dosya adı collision'ını önler
     * - Zaman damgası dosyanın ne zaman yüklendiğini gösterir
     * 
     * Math.round(Math.random() * 1E9): Ek rastgelelik.
     * Aynı milisaniyede iki dosya yüklense bile çakışma olmaz.
     * 
     * path.extname(): Dosya uzantısını çıkarır (.jpg, .png, vb.)
     */
    filename: function (req, file, cb) {
        const uniqueName = `post-${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        cb(null, uniqueName + path.extname(file.originalname));
    },
});

/* ═══════════════════════════════════════════════════════════════════════════
   FILE FILTER — Dosya Türü Kontrolü
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * fileFilter — Sadece izin verilen dosya türlerini kabul eder.
 * MIME type kontrolü, dosya uzantısı kontrolünden daha güvenilirdir.
 * Çünkü uzantı kolayca değiştirilebilir ama MIME type dosyanın
 * gerçek içeriğini (magic bytes) yansıtır.
 * 
 * İzin verilen türler:
 * - image/jpeg (.jpg, .jpeg)
 * - image/png (.png)
 * - image/webp (.webp) — modern web formatı
 * - image/gif (.gif)
 * 
 * Kötü niyetli dosya yükleme (shell script, virus) bu filtreyle
 * engellenir. Ancak production'da ek kontroller (virus scan,
 * image processing) da yapılmalıdır.
 */
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Sadece JPEG, PNG, WebP ve GIF formatları desteklenir'), false);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   MULTER INSTANCE
   ═══════════════════════════════════════════════════════════════════════════ */

const upload = multer({
    storage,
    fileFilter,
    /*
     * limits — Dosya boyutu sınırı.
     * 5 * 1024 * 1024 = 5MB
     * Bu sınır aşıldığında LIMIT_FILE_SIZE hatası fırlatılır.
     * Client-side'da da aynı kontrol yapılır (defense in depth).
     */
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
});

module.exports = upload;
