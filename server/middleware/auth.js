/* ==========================================================================
   Auth Middleware — JWT Doğrulama ve Yetkilendirme
   ==========================================================================
   Bu middleware, korumalı route'lara erişimi kontrol eder.
   
   JWT DOĞRULAMA AKIŞI:
   1. Request header'dan token çıkarılır
   2. Token imzası doğrulanır (secret key ile)
   3. Token'daki user ID ile veritabanından kullanıcı bulunur
   4. Kullanıcı bilgisi req.user'a eklenir
   5. Sonraki middleware/controller'a geçilir
   
   BEARER TOKEN FORMATI:
   Authorization header'ı "Bearer <token>" formatındadır.
   "Bearer" öneki, OAuth 2.0 standardının bir parçasıdır.
   Token kısmı "Bearer " (6 karakter + boşluk) sonrası alınır.
   
   KULLANIM:
   router.get('/profile', protect, getProfile);
   → protect middleware'i başarılı olursa getProfile çalışır.
   → Başarısız olursa 401 Unauthorized döner.
   ========================================================================== */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/*
 * protect — JWT token doğrulama middleware'i.
 * Korumalı route'larda route handler'dan önce çalışır.
 */
const protect = async (req, res, next) => {
    let token;

    /* ─── Token Çıkarma ────────────────────────────────────────────────── */
    /*
     * Authorization header'ını kontrol et.
     * Geçerli format: "Bearer eyJhbGciOiJIUzI1NiIs..."
     * startsWith('Bearer') kontrolü, header formatını doğrular.
     */
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    /* ─── Token Yoksa → Yetkisiz ───────────────────────────────────────── */
    if (!token) {
        const error = new Error('Bu işlem için giriş yapmanız gerekmektedir');
        error.statusCode = 401;
        return next(error);
    }

    try {
        /* ─── Token Doğrulama ──────────────────────────────────────────── */
        /*
         * jwt.verify() — Token'ın imzasını ve süresini doğrular.
         * Geçersiz imza → JsonWebTokenError fırlatır
         * Süresi dolmuş → TokenExpiredError fırlatır
         * Geçerli → Payload objesini döner { id: '...', iat: ..., exp: ... }
         */
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        /* ─── Kullanıcı Sorgulama ──────────────────────────────────────── */
        /*
         * Token'daki ID ile veritabanından kullanıcıyı bul.
         * .select('-password') → Şifre alanını hariç tut.
         * 
         * Kullanıcı silindiyse veya devre dışı bırakıldıysa token
         * geçerli olsa bile erişim reddedilir.
         */
        const user = await User.findById(decoded.id).select('-password');

        if (!user) {
            const error = new Error('Bu token ile ilişkili kullanıcı bulunamadı');
            error.statusCode = 401;
            return next(error);
        }

        /* ─── Request'e Kullanıcı Ekleme ───────────────────────────────── */
        /*
         * req.user = user → Sonraki middleware ve controller'lar
         * req.user üzerinden oturum açmış kullanıcıya erişebilir.
         * Bu, Express'te yaygın bir pattern'dir.
         */
        req.user = user;
        next();

    } catch (error) {
        /*
         * jwt.verify() hataları errorHandler middleware'inde yakalanır.
         * JsonWebTokenError ve TokenExpiredError için özel mesajlar döner.
         */
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   ROLE-BASED ACCESS CONTROL (RBAC)
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * authorize — Belirli rollere erişim kısıtlaması.
 * Higher-order function: Rolleri parametre olarak alır ve
 * middleware fonksiyonu döner (closure pattern).
 * 
 * KULLANIM:
 * router.delete('/post/:id', protect, authorize('admin'), deletePost);
 * → Önce token doğrulanır (protect), sonra rol kontrol edilir.
 * 
 * ...roles → Rest parameter: birden fazla rol kabul eder.
 * authorize('admin', 'moderator') → her iki rol de yetkili.
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            const error = new Error('Bu işlem için yetkiniz bulunmamaktadır');
            error.statusCode = 403;
            return next(error);
        }
        next();
    };
};

module.exports = { protect, authorize };
