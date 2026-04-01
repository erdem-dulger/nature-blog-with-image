/* ==========================================================================
   Auth Controller — Kimlik Doğrulama İş Mantığı
   ==========================================================================
   Bu controller, kullanıcı kayıt, giriş ve profil işlemlerini yönetir.
   
   CONTROLLER PATTERN:
   Her controller fonksiyonu (req, res, next) parametreleri alır:
   - req: Gelen HTTP request (body, params, query, headers)
   - res: HTTP response (json, status)
   - next: Hata durumunda error handler'a yönlendirme
   
   ASYNC/AWAIT + TRY-CATCH:
   Veritabanı sorguları asenkron işlemlerdir. async/await ile
   okunabilir kod yazılır. Hatalar try-catch ile yakalanır ve
   next(error) ile global error handler'a yönlendirilir.
   
   TOKEN RESPONSE PATTERN:
   Kayıt ve giriş işlemlerinde JWT token üretilir ve response'ta
   döndürülür. Client bu token'ı her istekte Authorization header'da
   gönderir. Bu "stateless authentication" yaklaşımıdır — server
   oturum bilgisi tutmaz, her istek kendi kimlik bilgisini taşır.
   ========================================================================== */

const User = require('../models/User');

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Yeni kullanıcı kaydı
   @route   POST /api/auth/register
   @access  Public (herkes erişebilir)
   ═══════════════════════════════════════════════════════════════════════════ */
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        /* ─── E-posta Benzersizlik Kontrolü ──────────────────────────────── */
        /*
         * Mongoose unique constraint 11000 hatası fırlatır ama
         * daha iyi UX için önceden kontrol ediyoruz.
         * Bu sayede kullanıcıya daha anlamlı hata mesajı verilir.
         */
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            const error = new Error('Bu e-posta adresi zaten kayıtlıdır');
            error.statusCode = 400;
            return next(error);
        }

        /* ─── Kullanıcı Oluşturma ────────────────────────────────────────── */
        /*
         * User.create() → yeni doküman oluşturur ve kaydeder.
         * pre('save') middleware'i otomatik olarak şifreyi hash'ler.
         * Validasyonlar (required, minlength vb.) burada çalışır.
         */
        const user = await User.create({ name, email, password });

        /* ─── Token Üretimi ve Response ──────────────────────────────────── */
        /*
         * Kayıt sonrası otomatik giriş — kullanıcı tekrar login
         * sayfasına yönlendirilmez. Token ile hemen authenticated
         * olarak işlem yapabilir.
         * 
         * 201 Created: Yeni kaynak başarıyla oluşturuldu.
         */
        const token = user.generateToken();

        res.status(201).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role,
                },
            },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Kullanıcı girişi
   @route   POST /api/auth/login
   @access  Public
   ═══════════════════════════════════════════════════════════════════════════ */
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        /* ─── Giriş Bilgisi Kontrolü ─────────────────────────────────────── */
        if (!email || !password) {
            const error = new Error('E-posta ve şifre gereklidir');
            error.statusCode = 400;
            return next(error);
        }

        /* ─── Kullanıcı Sorgulama ────────────────────────────────────────── */
        /*
         * .select('+password') → Normalde select: false olan password
         * alanını bu sorguda dahil eder. Şifre karşılaştırması için gerekli.
         * 
         * Kullanıcı bulunamadığında genel bir mesaj verilir:
         * "E-posta veya şifre hatalı" → Hangi bilginin yanlış olduğu
         * belirtilmez. Bu güvenlik best practice'idir — saldırgan
         * geçerli e-posta adreslerini tespit edemez (user enumeration).
         */
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            const error = new Error('E-posta veya şifre hatalı');
            error.statusCode = 401;
            return next(error);
        }

        /* ─── Şifre Doğrulama ────────────────────────────────────────────── */
        /*
         * matchPassword() — bcrypt.compare() ile şifre karşılaştırır.
         * Timing-safe: Doğru ve yanlış şifre aynı sürede kontrol edilir.
         */
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            const error = new Error('E-posta veya şifre hatalı');
            error.statusCode = 401;
            return next(error);
        }

        /* ─── Token ve Response ──────────────────────────────────────────── */
        const token = user.generateToken();

        res.status(200).json({
            status: 'success',
            token,
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role,
                },
            },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Oturum açmış kullanıcının profilini getir
   @route   GET /api/auth/me
   @access  Private (token gerekli)
   ═══════════════════════════════════════════════════════════════════════════ */
const getMe = async (req, res, next) => {
    try {
        /*
         * req.user — protect middleware tarafından eklenir.
         * Kullanıcı zaten doğrulanmış durumda, ekstra sorgu
         * gerekmez ama güncel veri için fresh query yapıyoruz.
         */
        const user = await User.findById(req.user.id);

        res.status(200).json({
            status: 'success',
            data: { user },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Kullanıcı profilini güncelle
   @route   PUT /api/auth/me
   @access  Private
   ═══════════════════════════════════════════════════════════════════════════ */
const updateProfile = async (req, res, next) => {
    try {
        /*
         * Sadece izin verilen alanların güncellenmesini sağla.
         * Bu, "mass assignment" saldırısını önler — kullanıcı
         * role veya password alanını body'ye ekleyerek
         * admin yapamaz veya şifre değiştiremez.
         */
        const allowedFields = { name: req.body.name };

        if (req.body.avatar) {
            allowedFields.avatar = req.body.avatar;
        }

        /*
         * findByIdAndUpdate — dokümanı bul ve güncelle.
         * new: true → Güncellenmiş dokümanı döner (eski halini değil).
         * runValidators: true → Güncelleme sırasında da validasyon çalışır.
         */
        const user = await User.findByIdAndUpdate(
            req.user.id,
            allowedFields,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            status: 'success',
            data: { user },
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, getMe, updateProfile };
