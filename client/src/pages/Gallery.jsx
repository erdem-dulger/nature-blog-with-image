/* ==========================================================================
   Gallery Page — Fotoğraf Galerisi
   ==========================================================================
   Galeri sayfası, tüm blog gönderilerini filtrelenebilir bir grid içinde
   sunar. Kullanıcı kategorilere göre filtreleme yapabilir.
   
   FILTER MEKANİZMASI:
   useState ile aktif kategori takip edilir. 'Tümü' seçildiğinde
   tüm gönderiler gösterilir, belirli bir kategori seçildiğinde
   Array.filter() ile eşleşen gönderiler listelenir.
   
   Bu yaklaşım client-side filtering'dir — küçük veri setleri için
   ideal. Sprint 5'te backend'e sorgu parametresi gönderilerek
   server-side filtering'e geçilecek.
   
   RESPONSIVE GRID:
   CSS Grid ile otomatik responsive layout:
   - Desktop: 3 sütun
   - Tablet: 2 sütun
   - Mobile: 1 sütun
   ========================================================================== */

import { useState, useEffect } from 'react';
import PhotoCard from '../components/ui/PhotoCard';
import { PhotoCardSkeleton } from '../components/ui/Skeleton';
import postService from '../services/postService';
import './Gallery.css';

/* 
 * Kategori listesi — filtre butonları için kullanılır.
 * Backend entegrasyonunda bu liste API'den çekilecek.
 */
const CATEGORIES = ['Tümü', 'Manzara', 'Yaban Hayatı', 'Orman', 'Su', 'Keşif', 'Makro', 'Gece'];

/*
 * Mock Data — Ana sayfa ile aynı formatı paylaşır.
 * DRY prensibine göre bu data Sprint 5'te merkezi bir
 * state management çözümüne taşınacak.
 */
// Mock data kaldırıldı — artık API'den çekiliyor

function Gallery() {
    /*
     * activeCategory state'i — aktif filtre kategorisini tutar.
     * Varsayılan olarak 'Tümü' seçilidir.
     */
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeCategory, setActiveCategory] = useState('Tümü');

    /* ─── API'den Veri Çekme ────────────────────────────────────────── */
    useEffect(() => {
        const fetchPosts = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const params = {};
                if (activeCategory !== 'Tümü') {
                    params.category = activeCategory;
                }

                const response = await postService.getAllPosts(params);
                setPosts(response.data.posts);
            } catch (err) {
                setError('Gönderiler yüklenirken bir hata oluştu.');
                console.error('Gallery fetch error:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPosts();
    }, [activeCategory]);

    return (
        <div className="gallery section">
            <div className="container">
                {/* ─── Header ─── */}
                <div className="gallery__header">
                    <span className="gallery__subtitle">Fotoğraf Galerisi</span>
                    <h1 className="gallery__title">Tüm Gönderiler</h1>
                    <p className="gallery__description">
                        Doğanın büyüleyici güzelliğini keşfedin. Kategorilere göre filtreleyebilirsiniz.
                    </p>
                </div>

                {/* ─── Category Filters ─── */}
                <div className="gallery__filters">
                    {CATEGORIES.map(category => (
                        <button
                            key={category}
                            className={`gallery__filter-btn ${activeCategory === category ? 'gallery__filter-btn--active' : ''}`}
                            onClick={() => setActiveCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Hata Durumu */}
                {error && (
                    <div className="gallery__status gallery__status--error">
                        <p>{error}</p>
                        <button onClick={() => window.location.reload()}>Tekrar Dene</button>
                    </div>
                )}

                {/* Content Grid */}
                <div className="gallery__grid">
                    {isLoading ? (
                        Array(6).fill(0).map((_, i) => (
                            <PhotoCardSkeleton key={i} />
                        ))
                    ) : !error && posts.map((post, index) => (
                        <PhotoCard
                            key={post.id}
                            id={post.id}
                            image={post.image}
                            title={post.title}
                            excerpt={post.excerpt}
                            author={post.author?.name}
                            date={post.createdAt}
                            category={post.category}
                            animationDelay={index * 80}
                        />
                    ))}
                </div>

                {/* Sonuç bulunamadı durumu */}
                {!isLoading && !error && posts.length === 0 && (
                    <div className="gallery__empty">
                        <span className="gallery__empty-icon">🔍</span>
                        <h3>Gönderi Bulunamadı</h3>
                        <p>Bu kategoride henüz gönderi yok. Başka bir kategori deneyin.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Gallery;
