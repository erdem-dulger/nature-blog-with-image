/* ==========================================================================
   Home Page — Ana Sayfa Component'i
   ==========================================================================
   Ana sayfa, uygulamanın giriş noktası olarak hem hero bölümü hem de
   öne çıkan blog gönderilerini sergiler. İki ana bölümden oluşur:
   
   1. HERO SECTION: Tam ekran, etkileyici bir karşılama alanı.
      - Full-viewport height gradient arka plan
      - Büyük tipografi ile marka mesajı
      - CTA (Call to Action) butonları
      - Scroll indicator animasyonu
   
   2. FEATURED POSTS: Öne çıkan blog gönderileri grid'i.
      - Responsive grid layout (1-2-3 sütun)
      - PhotoCard component'leri ile tutarlı kartlar
      - Staggered animation ile sıralı giriş efekti
   
   MOCK DATA:
   Sprint 5'te bu data API'den çekilecek. Şu anda mock data kullanılarak
   frontend'in doğru çalıştığı doğrulanır. Bu "contract-first" yaklaşımı,
   frontend ve backend'in paralel geliştirilebilmesini sağlar.
   ========================================================================== */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PhotoCard from '../components/ui/PhotoCard';
import Button from '../components/ui/Button';
import postService from '../services/postService';
import { PhotoCardSkeleton } from '../components/ui/Skeleton';
import './Home.css';

/*
 * Mock Data — Geçici blog gönderi verileri.
 * Bu yapı, backend API'nin döneceği response formatını taklit eder.
 * Sprint 5'te bu data, API çağrısı ile değiştirilecek.
 * 
 * Her post objesi şu alanları içerir:
 * - id: Benzersiz tanımlayıcı (MongoDB ObjectId formatı simulasyonu)
 * - image: Unsplash'tan yüksek kaliteli doğa fotoğrafları
 * - title: SEO-friendly başlık
 * - excerpt: 2-3 cümlelik özet
 * - author: Yazar adı
 * - date: ISO 8601 formatında tarih
 * - category: Kategori etiketi
 */
// Mock data kaldırıldı — artık API'den çekiliyor

function Home() {
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchFeaturedPosts = async () => {
            try {
                // Sadece son 6 postu çek
                const response = await postService.getAllPosts({ limit: 6 });
                setPosts(response.data.posts);
            } catch (error) {
                console.error('Home posts fetch error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchFeaturedPosts();
    }, []);
    return (
        <div className="home">
            {/* ═══════════════════════════════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════════════════════════════
          Full-viewport hero alanı — kullanıcının ilk gördüğü, etkileyici 
          bir giriş bölümü. Gradient overlay ile koyu bir arka plan üzerine 
          beyaz tipografi kullanılarak yüksek kontrast ve okunabilirlik sağlanır.
          
          CSS'te background-image kullanmak yerine gradient overlay tercih 
          edilmiştir — bu sayede herhangi bir arka plan görseli eklendiğinde
          metnin her zaman okunabilir kalması garantilenir.
      */}
            <section className="hero">
                <div className="hero__overlay" />
                <div className="hero__content container">
                    <span className="hero__badge animate-fade-in">🌿 Doğa Fotoğrafçılığı Blogu</span>
                    <h1 className="hero__title animate-fade-in-up">
                        Doğanın Büyüleyici<br />
                        <span className="hero__title-accent">Güzelliğini</span> Keşfedin
                    </h1>
                    <p className="hero__subtitle animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                        Her fotoğraf bir hikaye, her an bir keşif. Doğanın en etkileyici
                        anlarını yakalayan fotoğrafçıların gözünden dünyaya bakın.
                    </p>
                    <div className="hero__actions animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                        <Link to="/gallery">
                            <Button variant="accent" size="lg">
                                Galeriyi Keşfet →
                            </Button>
                        </Link>
                        <Link to="/create">
                            <Button variant="outline" size="lg">
                                Gönderi Paylaş
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* 
         * Scroll Indicator — kullanıcıya aşağı kaydırma ipucu veren
         * animasyonlu bir ok. CSS'te bounce animasyonu ile dikkat çeker.
         */}
                <div className="hero__scroll-indicator">
                    <div className="hero__scroll-mouse">
                        <div className="hero__scroll-wheel" />
                    </div>
                    <span className="hero__scroll-text">Keşfetmek için kaydır</span>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════
          STATS SECTION — İstatistik Göstergeleri
          ═══════════════════════════════════════════════════════════════════ */}
            <section className="stats section">
                <div className="stats__container container">
                    <div className="stats__item animate-fade-in">
                        <span className="stats__number">500+</span>
                        <span className="stats__label">Fotoğraf</span>
                    </div>
                    <div className="stats__item animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <span className="stats__number">50+</span>
                        <span className="stats__label">Fotoğrafçı</span>
                    </div>
                    <div className="stats__item animate-fade-in" style={{ animationDelay: '200ms' }}>
                        <span className="stats__number">81</span>
                        <span className="stats__label">İl Keşfedildi</span>
                    </div>
                    <div className="stats__item animate-fade-in" style={{ animationDelay: '300ms' }}>
                        <span className="stats__number">10K+</span>
                        <span className="stats__label">Takipçi</span>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════
          FEATURED POSTS — Öne Çıkan Gönderiler
          ═══════════════════════════════════════════════════════════════════
          CSS Grid ile responsive kart grid'i oluşturulur.
          map() ile mock data'dan PhotoCard component'leri dinamik 
          olarak oluşturulur. key prop'u React'ın reconciliation 
          algoritması için zorunludur — her element benzersiz olmalıdır.
      */}
            <section className="featured section">
                <div className="container">
                    <div className="featured__header">
                        <span className="featured__subtitle">Son Gönderiler</span>
                        <h2 className="featured__title">Öne Çıkan Fotoğraflar</h2>
                        <p className="featured__description">
                            Doğa fotoğrafçılarımızın en beğenilen ve en çok okunan gönderileri
                        </p>
                    </div>

                    <div className="featured__grid">
                        {isLoading ? (
                            Array(3).fill(0).map((_, i) => (
                                <PhotoCardSkeleton key={i} />
                            ))
                        ) : (
                            posts.map((post, index) => (
                                <PhotoCard
                                    key={post.id}
                                    id={post.id}
                                    image={post.image}
                                    title={post.title}
                                    excerpt={post.excerpt}
                                    author={post.author?.name}
                                    date={post.createdAt}
                                    category={post.category}
                                    animationDelay={index * 100}
                                />
                            ))
                        )}
                        {!isLoading && posts.length === 0 && (
                            <p className="featured__empty">Henüz hiç gönderi paylaşılmamış.</p>
                        )}
                    </div>

                    <div className="featured__cta">
                        <Link to="/gallery">
                            <Button variant="outline" size="lg">
                                Tüm Gönderileri Gör →
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════════════
          CTA SECTION — Call to Action
          ═══════════════════════════════════════════════════════════════════ */}
            <section className="cta section">
                <div className="container">
                    <div className="cta__card">
                        <div className="cta__content">
                            <h2 className="cta__title">Hikayenizi Paylaşın</h2>
                            <p className="cta__text">
                                Doğada keşfettiğiniz anları, hikayeleri ve fotoğrafları
                                topluluğumuzla paylaşın. Her bakış açısı değerlidir.
                            </p>
                            <div className="cta__actions">
                                <Link to="/register">
                                    <Button variant="accent" size="lg">
                                        Hemen Başlayın
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;
