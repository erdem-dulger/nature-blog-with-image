/* ==========================================================================
   Auth Routes — Kimlik Doğrulama Endpoint'leri
   ==========================================================================
   Express Router, endpoint tanımlarını modüler olarak organize eder.
   Her route dosyası, ilgili controller fonksiyonlarını HTTP method'ları
   ile eşleştirir.
   
   RESTful CONVENTION:
   POST /register → Yeni kaynak oluşturma (kullanıcı)
   POST /login    → Oturum başlatma
   GET  /me       → Mevcut kullanıcı bilgisi
   PUT  /me       → Mevcut kullanıcı güncelleme
   ========================================================================== */

const express = require('express');
const router = express.Router();
const { register, login, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

/*
 * Public routes — token gerekmez.
 * Kayıt ve giriş işlemleri herkese açıktır.
 */
router.post('/register', register);
router.post('/login', login);

/*
 * Protected routes — protect middleware token doğrulaması yapar.
 * route().get().put() — aynı path için birden fazla HTTP method tanımlar.
 * Bu, DRY prensibi ile path tekrarını önler.
 */
router.route('/me')
    .get(protect, getMe)
    .put(protect, updateProfile);

module.exports = router;
