/* ==========================================================================
   MongoDB Connection — Veritabanı Bağlantı Modülü
   ==========================================================================
   Bu modül, Mongoose ORM kullanarak MongoDB'ye bağlantı kurar.
   
   MONGOOSE NEDİR?
   Mongoose, MongoDB için Node.js ODM (Object Data Modeling) kütüphanesidir.
   Şu avantajları sağlar:
   - Schema validation (veri yapısı doğrulama)
   - Type casting (otomatik tür dönüşümü)
   - Query building (sorgu oluşturma yardımcıları)
   - Middleware hooks (pre/post save, validate, vb.)
   - Population (ilişkisel veri çekme)
   
   BAĞLANTI STRATEJİSİ:
   Uygulama başlangıcında bir kez bağlantı kurulur. Mongoose connection
   pooling sayesinde birden fazla eş zamanlı sorgu verimli şekilde
   işlenir. Varsayılan pool boyutu 5'tir (production'da artırılabilir).
   
   HATA YÖNETİMİ:
   Bağlantı hatası durumunda process.exit(1) çağrılır — uygulama
   veritabanı olmadan çalışamaz. Bu "fail fast" prensibidir.
   Kubernetes/Docker ortamında container otomatik olarak restart edilir.
   ========================================================================== */

const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        /*
         * mongoose.connect() — MongoDB'ye asenkron bağlantı kurar.
         * MONGODB_URI environment variable'dan okunur (güvenlik).
         * 
         * Mongoose 6+ sürümünden itibaren useNewUrlParser, useUnifiedTopology
         * gibi opsiyonlar varsayılan olarak aktiftir ve belirtilmesine
         * gerek yoktur.
         */
        const conn = await mongoose.connect(process.env.MONGODB_URI);

        console.log(`✅ MongoDB bağlantısı kuruldu: ${conn.connection.host}`);

        /*
         * Bağlantı event listener'ları — bağlantı durumu değişikliklerini
         * takip eder. Özellikle production'da bağlantı sorunlarını
         * tespit etmek için önemlidir.
         */
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB bağlantı hatası:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️  MongoDB bağlantısı kesildi');
        });

    } catch (error) {
        /*
         * Bağlantı kurulamazsa uygulama başlatılamaz.
         * Exit code 1 → hata ile çıkış anlamına gelir.
         * Process manager (PM2, Docker) bu durumda restart tetikler.
         */
        console.error(`❌ MongoDB bağlantı hatası: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
