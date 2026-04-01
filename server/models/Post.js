/* ==========================================================================
   Post Model — Blog Gönderisi Veritabanı Şeması
   ==========================================================================
   Blog gönderilerinin MongoDB'deki veri yapısını tanımlar.
   
   İLİŞKİSEL VERİ (Population):
   MongoDB ilişkisel değildir ama Mongoose'un populate() özelliği
   ile "ilişki benzeri" veri çekme yapılabilir.
   
   author alanı, User koleksiyonundaki bir dokümanın _id'sini tutar.
   ref: 'User' sayesinde post sorgulanırken .populate('author')
   ile yazarın tam bilgisi (name, email, avatar) otomatik çekilir.
   
   Bu, SQL'deki JOIN işlemine benzer ama MongoDB tarafında iki
   ayrı sorgu olarak çalışır. Performans açısından, sık erişilen
   alanlar (name) gömülü (embedded) olarak da tutulabilir.
   ========================================================================== */

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    /*
     * title — Gönderi başlığı.
     * trim + minlength + maxlength: Veri kalitesi kontrolü.
     * İndexleme veya arama için ileride text index eklenebilir.
     */
    title: {
        type: String,
        required: [true, 'Başlık alanı zorunludur'],
        trim: true,
        minlength: [5, 'Başlık en az 5 karakter olmalıdır'],
        maxlength: [150, 'Başlık en fazla 150 karakter olabilir'],
    },

    /*
     * content — Gönderi gövde metni.
     * Uzun text içeriği için minlength sınırı kalite kontrolü sağlar.
     * Sprint 5'te Markdown desteği eklenecek.
     */
    content: {
        type: String,
        required: [true, 'İçerik alanı zorunludur'],
        minlength: [50, 'İçerik en az 50 karakter olmalıdır'],
    },

    /*
     * image — Gönderi kapak görseli URL'si.
     * Multer ile yüklenen dosyanın path'i burada saklanır.
     * Varsayılan olarak boş — görselsiz gönderi paylaşılabilir.
     */
    image: {
        type: String,
        default: '',
    },

    /*
     * category — Gönderi kategorisi.
     * enum: Sadece tanımlı kategorilere izin verir.
     * Bu, veri tutarlılığını sağlar ve frontend'teki filtrelerle
     * uyumlu kalmasını garanti eder.
     */
    category: {
        type: String,
        required: [true, 'Kategori alanı zorunludur'],
        enum: {
            values: ['Manzara', 'Yaban Hayatı', 'Orman', 'Su', 'Keşif', 'Makro', 'Gece'],
            message: '{VALUE} geçerli bir kategori değildir',
        },
    },

    /*
     * author — Gönderiyi oluşturan kullanıcı referansı.
     * ref: 'User' → populate() ile User koleksiyonundan veri çekmeyi sağlar.
     * 
     * Bu ObjectId referansı, MongoDB'nin "manual reference" yöntemidir.
     * Mongoose bunu otomatik olarak yönetir ve tip kontrolü yapar.
     */
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Yazar bilgisi zorunludur'],
    },

    /*
     * likes — Gönderiyi beğenen kullanıcıların ID listesi.
     * Array of ObjectId — her eleman bir User referansıdır.
     * Aynı kullanıcının birden fazla beğenmesini controller'da kontrol ederiz.
     * likes.length ile beğeni sayısı hesaplanır.
     */
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],

    /*
     * readTime — Tahmini okuma süresi (dakika).
     * Controller'da içerik uzunluğuna göre otomatik hesaplanır.
     * Ortalama okuma hızı: ~200 kelime/dakika.
     */
    readTime: {
        type: Number,
        default: 1,
    },
}, {
    timestamps: true,
    /*
     * toJSON virtuals: true → Virtual field'ları JSON çıktısına dahil eder.
     * Virtual field'lar veritabanında saklanmaz, sorgu sırasında hesaplanır.
     */
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

/* ═══════════════════════════════════════════════════════════════════════════
   VIRTUAL FIELDS — Sanal Alanlar
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * likesCount — Beğeni sayısını döner.
 * Virtual: Veritabanında saklanmaz, her sorguda hesaplanır.
 * Bu, veri tutarsızlığını önler — likes array'i değiştiğinde
 * ayrı bir sayaç güncellemesi gerekmez.
 */
postSchema.virtual('likesCount').get(function () {
    return this.likes ? this.likes.length : 0;
});

/*
 * excerpt — İçeriğin kısa özeti (ilk 160 karakter).
 * Liste görünümlerinde tam içerik yerine özet gösterilir.
 * 160 karakter, SEO meta description standardına uygundur.
 */
postSchema.virtual('excerpt').get(function () {
    if (!this.content) return '';
    return this.content.length > 160
        ? this.content.substring(0, 160) + '...'
        : this.content;
});

/* ═══════════════════════════════════════════════════════════════════════════
   PRE-SAVE MIDDLEWARE — Otomatik Alan Hesaplama
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * readTime hesaplama — kayıt sırasında otomatik çalışır.
 * Türkçe için ortalama okuma hızı ~180 kelime/dakika kabul edilir.
 * Math.ceil: Yukarı yuvarlama (1.2 dk → 2 dk).
 * Math.max(1, ...) → Minimum 1 dakika (çok kısa içerikler için).
 */
postSchema.pre('save', function (next) {
    if (this.isModified('content')) {
        const wordCount = this.content.split(/\s+/).length;
        this.readTime = Math.max(1, Math.ceil(wordCount / 180));
    }
    next();
});

/* ═══════════════════════════════════════════════════════════════════════════
   INDEXES — Veritabanı İndeksleri
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * Compound index: { createdAt: -1 } → En yeni gönderiler önce
 * Category index: Kategori filtreleme sorgularını hızlandırır
 * Author index: Kullanıcı bazlı gönderi listesi için
 * 
 * İndeksler sorgu performansını dramatik olarak artırır.
 * -1: Azalan sıralama (descending) — en yeni önce.
 * Ama yazma (insert/update) performansını düşürür (trade-off).
 */
postSchema.index({ createdAt: -1 });
postSchema.index({ category: 1 });
postSchema.index({ author: 1 });

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
