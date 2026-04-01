/* ==========================================================================
   Post Controller — Blog Gönderisi İş Mantığı
   ==========================================================================
   CRUD (Create, Read, Update, Delete) operasyonlarını ve beğeni
   işlemini yönetir. Her fonksiyon RESTful API standardına uyar.
   
   POPULATE KULLANIMI:
   Post sorguları genellikle .populate('author', 'name avatar') ile
   yapılır. Bu, author ObjectId'si yerine yazarın name ve avatar
   bilgilerini döner. İkinci parametre dönen alanları sınırlar
   (projection) — gereksiz veri transferini önler.
   
   PAGINATİON:
   Liste endpoint'leri sayfalama destekler:
   - page: Sayfa numarası (varsayılan: 1)
   - limit: Sayfa başına öğe (varsayılan: 9)
   - skip: Atlanacak öğe sayısı = (page - 1) * limit
   
   Bu pattern, büyük veri setlerinde performans için kritiktir.
   Tüm veriyi tek seferde çekmek bellek ve bant genişliği israfıdır.
   ========================================================================== */

const Post = require('../models/Post');

// Helper: convert a stored upload path to a full URL (protocol + host)
const makeImageUrl = (req, imagePath) => {
    if (!imagePath) return imagePath;
    // If imagePath already looks like an absolute URL, return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `${req.protocol}://${req.get('host')}${imagePath}`;
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Tüm gönderileri listele (sayfalama + filtreleme)
   @route   GET /api/posts
   @access  Public
   ═══════════════════════════════════════════════════════════════════════════ */
const getPosts = async (req, res, next) => {
    try {
        /*
         * Query parametrelerini çıkar ve varsayılanları ata.
         * parseInt(): String → Number dönüşümü (query params her zaman string).
         * || operatörü: NaN veya 0 durumunda varsayılan değeri kullanır.
         */
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 9;
        const skip = (page - 1) * limit;

        /*
         * Filtre objesi — boş obje tüm dokümanları döner.
         * Kategori query parametresi varsa filtreye eklenir.
         * Bu, dinamik filtre oluşturma pattern'idir.
         */
        const filter = {};
        if (req.query.category) {
            filter.category = req.query.category;
        }

        /*
         * Arama desteği — title veya content'te arama.
         * $regex: Kısmi eşleşme (SQL'deki LIKE %keyword% gibi).
         * $options: 'i' → Case-insensitive (büyük/küçük harf duyarsız).
         * $or: title VEYA content'te eşleşme — herhangi birinde bulunması yeterli.
         */
        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: 'i' } },
                { content: { $regex: req.query.search, $options: 'i' } },
            ];
        }

        /*
         * Promise.all — İki bağımsız sorguyu paralel çalıştırır.
         * Sıralı çalıştırmak (await + await) yerine paralel çalıştırmak
         * toplam süreyi ~yarıya indirir. Her iki sonuca da ihtiyacımız var:
         * - posts: Sayfalanmış gönderi listesi
         * - total: Toplam gönderi sayısı (pagination bilgisi için)
         */
        const [posts, total] = await Promise.all([
            Post.find(filter)
                .populate('author', 'name avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Post.countDocuments(filter),
        ]);

        // Ensure each post.image is an absolute URL so the client can load it
        const postsWithUrls = posts.map(p => {
            const postObj = p.toObject ? p.toObject() : p;
            if (postObj.image) postObj.image = makeImageUrl(req, postObj.image);
            return postObj;
        });

        res.status(200).json({
            status: 'success',
            results: postsWithUrls.length,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                totalPosts: total,
            },
            data: { posts: postsWithUrls },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Tek gönderi detayı
   @route   GET /api/posts/:id
   @access  Public
   ═══════════════════════════════════════════════════════════════════════════ */
const getPost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'name avatar email');

        if (!post) {
            const error = new Error('Gönderi bulunamadı');
            error.statusCode = 404;
            return next(error);
        }

        // Convert image path to absolute URL
        const postObj = post.toObject ? post.toObject() : post;
        if (postObj.image) postObj.image = makeImageUrl(req, postObj.image);

        res.status(200).json({
            status: 'success',
            data: { post: postObj },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Yeni gönderi oluştur
   @route   POST /api/posts
   @access  Private (token gerekli)
   ═══════════════════════════════════════════════════════════════════════════ */
const createPost = async (req, res, next) => {
    try {
        /*
         * req.user.id — protect middleware tarafından eklenen kullanıcı ID'si.
         * Bu, gönderinin kimin tarafından oluşturulduğunu garanti eder.
         * Client-side'dan author gönderilemez — güvenlik açısından server
         * tarafında set edilir.
         */
        const postData = {
            title: req.body.title,
            content: req.body.content,
            category: req.body.category,
            author: req.user.id,
        };

        /*
         * Multer ile yüklenen dosya varsa path'i ekle.
         * req.file — multer middleware tarafından eklenir.
         * Sprint 4'te multer konfigürasyonu tamamlanacak.
         */
        if (req.file) {
            postData.image = `/uploads/${req.file.filename}`;
        }

        const post = await Post.create(postData);

        /*
         * Oluşturulan gönderiyi populate ile döndür.
         * Client'ın yazar bilgisini gösterebilmesi için gerekli.
         */
        await post.populate('author', 'name avatar');

        const created = post.toObject();
        if (created.image) created.image = makeImageUrl(req, created.image);

        res.status(201).json({
            status: 'success',
            data: { post: created },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Gönderi güncelle
   @route   PUT /api/posts/:id
   @access  Private (sadece yazar)
   ═══════════════════════════════════════════════════════════════════════════ */
const updatePost = async (req, res, next) => {
    try {
        let post = await Post.findById(req.params.id);

        if (!post) {
            const error = new Error('Gönderi bulunamadı');
            error.statusCode = 404;
            return next(error);
        }

        /* ─── Yazar Kontrolü ─────────────────────────────────────────────── */
        /*
         * toString() — ObjectId karşılaştırması için gerekli.
         * MongoDB ObjectId'leri obje olduğu için === ile doğru
         * karşılaştırma yapılamaz. String'e çevirmek gerekir.
         */
        if (post.author.toString() !== req.user.id) {
            const error = new Error('Bu gönderiyi düzenleme yetkiniz yok');
            error.statusCode = 403;
            return next(error);
        }

        /* ─── Güncelleme ─────────────────────────────────────────────────── */
        const updateData = {};
        if (req.body.title) updateData.title = req.body.title;
        if (req.body.content) updateData.content = req.body.content;
        if (req.body.category) updateData.category = req.body.category;
        if (req.file) updateData.image = `/uploads/${req.file.filename}`;

        post = await Post.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('author', 'name avatar');

        const updated = post.toObject();
        if (updated.image) updated.image = makeImageUrl(req, updated.image);

        res.status(200).json({
            status: 'success',
            data: { post: updated },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Gönderi sil
   @route   DELETE /api/posts/:id
   @access  Private (yazar veya admin)
   ═══════════════════════════════════════════════════════════════════════════ */
const deletePost = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            const error = new Error('Gönderi bulunamadı');
            error.statusCode = 404;
            return next(error);
        }

        /* ─── Yetki Kontrolü — Yazar veya Admin ──────────────────────────── */
        const isAuthor = post.author.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isAuthor && !isAdmin) {
            const error = new Error('Bu gönderiyi silme yetkiniz yok');
            error.statusCode = 403;
            return next(error);
        }

        /*
         * deleteOne() — dokümanı MongoDB'den kalıcı olarak siler.
         * Soft delete (isDeleted flag) kullanılabilir ama basitlik
         * açısından hard delete tercih edildi.
         */
        await post.deleteOne();

        res.status(200).json({
            status: 'success',
            message: 'Gönderi başarıyla silindi',
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Gönderiyi beğen / beğeniyi kaldır (toggle)
   @route   PUT /api/posts/:id/like
   @access  Private
   ═══════════════════════════════════════════════════════════════════════════ */
const toggleLike = async (req, res, next) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            const error = new Error('Gönderi bulunamadı');
            error.statusCode = 404;
            return next(error);
        }

        /*
         * Toggle pattern — beğeni varsa kaldır, yoksa ekle.
         * some(): Array'de koşulu sağlayan eleman var mı kontrol eder.
         * filter(): Belirtilen elemanı çıkarır (unlike).
         * push(): Yeni eleman ekler (like).
         * 
         * Bu toggle pattern, tek endpoint ile like/unlike işlemini
         * yönetir — client ayrı endpoint'ler hatırlamak zorunda kalmaz.
         */
        const userId = req.user.id;
        const isLiked = post.likes.some(id => id.toString() === userId);

        if (isLiked) {
            // Unlike — beğeniyi kaldır
            post.likes = post.likes.filter(id => id.toString() !== userId);
        } else {
            // Like — beğeni ekle
            post.likes.push(userId);
        }

        await post.save();

        res.status(200).json({
            status: 'success',
            data: {
                likesCount: post.likes.length,
                isLiked: !isLiked,
            },
        });

    } catch (error) {
        next(error);
    }
};

/* ═══════════════════════════════════════════════════════════════════════════
   @desc    Belirli kullanıcının gönderileri
   @route   GET /api/posts/user/:userId
   @access  Public
   ═══════════════════════════════════════════════════════════════════════════ */
const getUserPosts = async (req, res, next) => {
    try {
        const posts = await Post.find({ author: req.params.userId })
            .populate('author', 'name avatar')
            .sort({ createdAt: -1 });

        const postsWithUrls = posts.map(p => {
            const postObj = p.toObject ? p.toObject() : p;
            if (postObj.image) postObj.image = makeImageUrl(req, postObj.image);
            return postObj;
        });

        res.status(200).json({
            status: 'success',
            results: postsWithUrls.length,
            data: { posts: postsWithUrls },
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    getUserPosts,
};
