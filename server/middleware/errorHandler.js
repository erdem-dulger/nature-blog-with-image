/* ==========================================================================
   Global Error Handler Middleware
   ==========================================================================
   Express'te 4 parametreli middleware fonksiyonları otomatik olarak
   error handler olarak tanınır. Bu middleware, tüm controller'lardan
   fırlatılan hataları yakalar ve standart bir JSON response döner.
   
   NEDEN MERKEZİ HATA YÖNETİMİ?
   Her controller'da try-catch yazmak yerine, hataları next(error)
   ile bu middleware'e yönlendiririz. Bu şu avantajları sağlar:
   - DRY (Don't Repeat Yourself) — hata formatı tek yerde tanımlanır
   - Tutarlı hata response'ları — client her zaman aynı yapıda hata alır
   - Kolay bakım — hata formatı değiştiğinde tek yer güncellenir
   - Logging — tüm hatalar tek noktadan izlenebilir
   
   MONGOOSE HATA TİPLERİ:
   Mongoose, farklı hata durumları için farklı hata tipleri üretir.
   Her tip için uygun HTTP status kodu ve mesaj döneriz.
   ========================================================================== */

const errorHandler = (err, req, res, next) => {
    /*
     * Gelen hata objesinden status code ve mesaj çıkarılır.
     * Varsayılan: 500 Internal Server Error.
     * Controller'lar özel hata fırlatırken status code belirleyebilir:
     * const error = new Error('Mesaj'); error.statusCode = 404;
     */
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Sunucu hatası';

    /* ─── Mongoose Validation Error ────────────────────────────────────── */
    /*
     * Schema'daki required, minlength, maxlength, enum gibi
     * kurallar ihlal edildiğinde bu hata türü üretilir.
     * errors objesi, her geçersiz alan için ayrı bilgi içerir.
     * İlk hata mesajını kullanıcıya gösteririz.
     */
    if (err.name === 'ValidationError') {
        statusCode = 400;
        const messages = Object.values(err.errors).map(val => val.message);
        message = messages.join('. ');
    }

    /* ─── Mongoose Duplicate Key Error ─────────────────────────────────── */
    /*
     * unique: true kısıtı ihlal edildiğinde MongoDB 11000 hata kodu döner.
     * Örnek: Aynı e-posta ile ikinci kayıt denendiğinde.
     * keyValue objesinden hangi alanın duplicate olduğu bulunur.
     */
    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyValue)[0];
        message = `Bu ${field} zaten kullanılmaktadır`;
    }

    /* ─── Mongoose Cast Error ──────────────────────────────────────────── */
    /*
     * Geçersiz ObjectId formatı gönderildiğinde oluşur.
     * Örnek: /api/posts/gecersiz-id → CastError
     * Bu genellikle kötü niyetli veya hatalı URL denemesidir.
     */
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Geçersiz ID formatı';
    }

    /* ─── JWT Errors ───────────────────────────────────────────────────── */
    /*
     * JsonWebTokenError: Geçersiz veya bozuk token.
     * TokenExpiredError: Süresi dolmuş token.
     * Her iki durumda da 401 Unauthorized döneriz.
     */
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Geçersiz token. Lütfen tekrar giriş yapın.';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token süresi dolmuş. Lütfen tekrar giriş yapın.';
    }

    /* ─── Development vs Production ────────────────────────────────────── */
    /*
     * Development: Detaylı hata bilgisi (stack trace dahil) — debug için.
     * Production: Sadece mesaj — güvenlik için stack trace gizlenir.
     * Stack trace, dosya yolları ve kod yapısını ifşa edebilir.
     */
    const response = {
        status: 'error',
        message,
    };

    if (process.env.NODE_ENV === 'development') {
        response.error = err;
        response.stack = err.stack;
    }

    // Development ortamında hataları konsola yaz
    if (process.env.NODE_ENV === 'development') {
        console.error('❌ Error:', err);
    }

    res.status(statusCode).json(response);
};

module.exports = errorHandler;
