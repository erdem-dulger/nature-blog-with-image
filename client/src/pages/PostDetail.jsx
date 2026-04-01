/* ==========================================================================
   PostDetail Page — Blog Gönderisi Detay Sayfası
   ==========================================================================
   Tekil blog gönderisinin tam görünümünü sunar. URL'deki :id parametresi
   ile hangi gönderi gösterileceği belirlenir.
   
   useParams() HOOK:
   React Router'ın dynamic route parametrelerine erişim sağlar.
   /post/:id route'undaki :id değerini döner.
   
   CONTENT LAYOUT:
   max-width: 720px ile okuma deneyimi optimize edilir. Araştırmalar,
   satır başına 50-75 karakter arasının en okunabilir uzunluk olduğunu
   göstermektedir.
   ========================================================================== */

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import postService from '../services/postService';
import Button from '../components/ui/Button';
import './PostDetail.css';

function PostDetail() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    /* * Backend URL Tanımı: 
     * Sunucunun 5001 portunda çalıştığını bildiğimiz için burayı güncelledik.
     */
    const API_URL = 'http://localhost:5001';

    useEffect(() => {
        const fetchPost = async () => {
            console.log("--- FRONTEND KONTROL ---");
            console.log("URL'den gelen ID:", id); 

            setIsLoading(true);
            try {
                const response = await postService.getPost(id);
                
                console.log("Backend'den dönen tüm response:", response);
                // Backend'den veri { post: {...} } şeklinde dönüyor
                setPost(response.data.post);
            } catch (err) {
                console.error('Post detail fetch error:', err.response || err);
                setError('Gönderi bulunamadı veya bir hata oluştu.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPost();
    }, [id]);

    /* * getFullImageUrl:
     * Görsel yolunu düzenleyen kritik fonksiyon.
     * Veritabanında "uploads/" olsa da olmasa da yolu 5001 portuna bağlar.
     */
    const getFullImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/1200x600?text=Gorsel+Yok';
        
        // Zaten tam URL ise (http ile başlıyorsa) dokunma
        if (imagePath.startsWith('http')) return imagePath;

        // Yolun başında / varsa temizle, yoksa direkt kullan
        const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
        
        // Eğer veritabanı kaydı "uploads/" içermiyorsa araya ekle
        if (!cleanPath.startsWith('uploads/')) {
            return `${API_URL}/uploads/${cleanPath}`;
        }

        // Zaten "uploads/" içeriyorsa sadece base URL ekle
        return `${API_URL}/${cleanPath}`;
    };

    if (isLoading) {
        return (
            <div className="post-detail__status">
                <div className="loading-spinner"></div>
                <p>Gönderi yükleniyor...</p>
            </div>
        );
    }

    if (error || !post) {
        return (
            <div className="post-detail__status post-detail__status--error">
                <h2>Oooops!</h2>
                <p>{error || 'Gönderi bulunamadı.'}</p>
                <Link to="/gallery">
                    <Button variant="outline">Galeriye Dön</Button>
                </Link>
            </div>
        );
    }

    const formattedDate = new Date(post.createdAt || post.date).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <article className="post-detail">
            {/* ─── Hero Image ─── */}
            <div className="post-detail__hero">
                <img
                    src={getFullImageUrl(post.image)}
                    alt={post.title}
                    className="post-detail__hero-image"
                    onError={(e) => {
                        console.log("Resim yüklenemedi, denenen yol:", e.target.src);
                        e.target.src = 'https://via.placeholder.com/1200x600?text=Gorsel+Yuklenemedi';
                    }}
                />
                <div className="post-detail__hero-overlay" />
            </div>

            {/* ─── Content ─── */}
            <div className="post-detail__container container">
                <div className="post-detail__content animate-fade-in-up">
                    {/* Meta bilgiler */}
                    <div className="post-detail__meta">
                        <span className="post-detail__category">{post.category || 'Genel'}</span>
                        <span className="post-detail__dot">•</span>
                        <span className="post-detail__date">{formattedDate}</span>
                        <span className="post-detail__dot">•</span>
                        <span className="post-detail__read-time">{post.readTime || '5 dk'}</span>
                    </div>

                    {/* Başlık */}
                    <h1 className="post-detail__title">{post.title}</h1>

                    {/* Yazar bilgisi */}
                    <div className="post-detail__author">
                        <div className="post-detail__author-avatar">
                            {post.author?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="post-detail__author-info">
                            <span className="post-detail__author-name">{post.author?.name || 'Anonim'}</span>
                            <span className="post-detail__author-role">Doğa Fotoğrafçısı</span>
                        </div>
                    </div>

                    {/* Gönderi gövdesi - TAŞMA ENGELLEME BURADA */}
                    <div className="post-detail__body" style={{ wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                        {post.content && post.content.split('\n\n').map((paragraph, i) => {
                            if (paragraph.startsWith('## ')) {
                                return <h2 key={i}>{paragraph.replace('## ', '')}</h2>;
                            }
                            if (paragraph.startsWith('- ')) {
                                const items = paragraph.split('\n').filter(line => line.startsWith('- '));
                                return (
                                    <ul key={i}>
                                        {items.map((item, j) => (
                                            <li key={j}>{item.replace('- ', '')}</li>
                                        ))}
                                    </ul>
                                );
                            }
                            return <p key={i}>{paragraph}</p>;
                        })}
                    </div>

                    {/* Geri dönüş butonu */}
                    <div className="post-detail__actions">
                        <Link to="/gallery">
                            <Button variant="outline" size="md">
                                ← Galeriye Dön
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}

export default PostDetail;