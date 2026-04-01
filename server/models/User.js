/* ==========================================================================
   User Model — Kullanıcı Veritabanı Şeması
   ==========================================================================
   Bu model, kullanıcı verilerinin MongoDB'deki yapısını tanımlar.
   
   MONGOOSE SCHEMA:
   Schema, bir MongoDB koleksiyonundaki dokümanların yapısını ve
   kurallarını tanımlar. Her alan için:
   - Type: Veri türü (String, Number, Date, vb.)
   - Required: Zorunluluk kontrolü
   - Unique: Benzersizlik kısıtı (index oluşturur)
   - Default: Varsayılan değer
   - Validate: Özel doğrulama fonksiyonları
   
   ŞİFRE GÜVENLİĞİ:
   bcryptjs ile şifre hash'lenir — düz metin ASLA veritabanında
   saklanmamalıdır. pre('save') middleware'i, her kayıt veya
   şifre değişikliğinde otomatik olarak hash işlemi yapar.
   
   Salt round (12): Hash karmaşıklığı. Daha yüksek değer = daha
   güvenli ama daha yavaş. 12, iyi bir güvenlik/performans dengesidir.
   
   JWT TOKEN ÜRETİMİ:
   Instance method olarak tanımlanır — her user objesi kendi
   token'ını üretebilir. Token payload'ında sadece user ID bulunur.
   ========================================================================== */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
    /*
     * name — Kullanıcı adı soyadı.
     * trim: true → Başındaki ve sonundaki boşlukları otomatik temizler.
     * Bu, " Ahmet " gibi girdileri "Ahmet" olarak normalleştirir.
     */
    name: {
        type: String,
        required: [true, 'İsim alanı zorunludur'],
        trim: true,
        minlength: [2, 'İsim en az 2 karakter olmalıdır'],
        maxlength: [50, 'İsim en fazla 50 karakter olabilir'],
    },

    /*
     * email — Kullanıcı e-posta adresi.
     * unique: true → MongoDB'de unique index oluşturur.
     * Aynı e-posta ile ikinci kayıt denendiğinde 11000 hata kodu döner.
     * lowercase: true → Tüm e-postaları küçük harfe dönüştürür.
     * Bu, "User@Email.com" ve "user@email.com"ın aynı kabul edilmesini sağlar.
     * match: E-posta formatı regex validation'ı.
     */
    email: {
        type: String,
        required: [true, 'E-posta alanı zorunludur'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Geçerli bir e-posta adresi giriniz',
        ],
    },

    /*
     * password — Kullanıcı şifresi.
     * select: false → Varsayılan sorgularda şifre alanı DÖNMEZ.
     * Bu güvenlik önlemidir — şifre hash'i gereksiz yere client'a
     * gönderilmez. Şifre gerektiğinde .select('+password') kullanılır.
     * minlength: 6 → minimum şifre uzunluğu.
     */
    password: {
        type: String,
        required: [true, 'Şifre alanı zorunludur'],
        minlength: [6, 'Şifre en az 6 karakter olmalıdır'],
        select: false,
    },

    /*
     * avatar — Kullanıcı profil görseli URL'si.
     * Varsayılan olarak boş string — frontend'de baş harf avatarı
     * gösterilir. Sprint 4'te multer ile profil görseli yüklenebilir.
     */
    avatar: {
        type: String,
        default: '',
    },

    /*
     * role — Kullanıcı rolü (yetkilendirme için).
     * enum: Sadece belirtilen değerlerden biri kabul edilir.
     * 'admin' rolü gelecekte içerik moderasyonu için kullanılacak.
     */
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
}, {
    /*
     * timestamps: true → created_at ve updated_at alanlarını
     * otomatik olarak ekler ve yönetir. Bu opsiyonla manuel olarak
     * tarih takibi yapma ihtiyacı ortadan kalkar.
     */
    timestamps: true,
});

/* ═══════════════════════════════════════════════════════════════════════════
   PRE-SAVE MIDDLEWARE — Şifre Hash'leme
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * Mongoose pre-save hook — doküman kaydedilmeden ÖNCE çalışır.
 * 
 * isModified('password') kontrolü önemlidir:
 * Kullanıcı sadece adını güncellediğinde şifre tekrar hash'lenmez.
 * Bu kontrol olmadan her save() çağrısında şifre çift hash'lenir
 * ve kullanıcı bir daha giriş yapamaz.
 * 
 * bcrypt.genSalt(12):
 * Salt, hash'e rastgelelik ekler. Aynı şifre farklı salt ile
 * farklı hash üretir — rainbow table saldırılarını engeller.
 * Round 12, ~300ms hash süresi demektir (brute-force zorlaştırır).
 */
userSchema.pre('save', async function (next) {
    // Şifre değişmemişse bu middleware'i atla
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

/* ═══════════════════════════════════════════════════════════════════════════
   INSTANCE METHODS
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * matchPassword — Girilen şifreyi hash ile karşılaştırır.
 * bcrypt.compare() timing-safe karşılaştırma yapar.
 * Bu, timing attack'larına karşı koruma sağlar.
 * 
 * NOT: Arrow function kullanılmaz çünkü 'this' context'ine
 * (yani user dokümanına) erişim gerekir.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

/*
 * generateToken — JWT access token üretir.
 * Payload: { id: user._id } → Token'da sadece user ID bulunur.
 * Hassas bilgiler (e-posta, role) token'a eklenmez.
 * 
 * expiresIn: Token geçerlilik süresi (30d varsayılan).
 * Süresi dolan token ile istek yapılamaz — kullanıcı tekrar
 * giriş yapmalıdır. Refresh token mekanizması Sprint 6'da eklenebilir.
 */
userSchema.methods.generateToken = function () {
    return jwt.sign(
        { id: this._id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '30d' }
    );
};

/*
 * toJSON — JSON serialization sırasında hassas alanları çıkarır.
 * API response'larında password ve __v alanları otomatik olarak
 * kaldırılır. Bu, select: false'un ek güvenlik katmanıdır.
 */
userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    delete user.__v;
    return user;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
