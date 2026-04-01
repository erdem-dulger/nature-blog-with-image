/* ==========================================================================
   PhotoCard Component — Fotoğraf Kartı UI Elementi
   ==========================================================================
   Bu component, blog gönderilerini görsel bir kart formatında sunar.
   Her kart bir fotoğraf, başlık, özet, yazar bilgisi ve tarih içerir.
   
   LAZY LOADING:
   <img> elementinde loading="lazy" attribute'u kullanılarak tarayıcının
   native lazy loading desteği etkinleştirilir. Bu, viewport dışındaki
   görsellerin yüklenmesini erteleyerek:
   - İlk sayfa yükleme süresini azaltır
   - Bandwidth tasarrufu sağlar
   - Core Web Vitals (LCP, CLS) metriklerini iyileştirir
   
   HOVER EFEKTI:
   Kart hover'da yukarı hareket eder (translateY) ve görsel zoom yapar
   (scale). Bu micro-interaction, kullanıcıya etkileşim ipucu verir
   ve premium bir his oluşturur.
   
   ACCESSIBILITY:
   - Tüm kart tıklanabilir bir link'tir
   - Görsel için alt text zorunludur
   - Kart focus state'i tanımlıdır
   ========================================================================== */

import { Link } from 'react-router-dom';
import './PhotoCard.css';

function PhotoCard({
    id,
    image,
    title,
    excerpt,
    author,
    date,
    category,
    // animationDelay: staggered animation için her kartın farklı
    // gecikme ile gelmesini sağlar (grid'de waterfall efekti)
    animationDelay = 0
}) {
    /*
     * Tarih formatlama — JavaScript'in Intl.DateTimeFormat API'si
     * ile locale-aware tarih formatlaması yapılır.
     * Türkçe locale kullanılarak "15 Ocak 2025" gibi okunabilir
     * tarih formatı elde edilir.
     */
    const formattedDate = new Date(date).toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <Link
            to={`/post/${id}`}
            className="photo-card animate-fade-in-up"
            style={{ animationDelay: `${animationDelay}ms` }}
        >
            {/* 
       * Image Container — overflow: hidden ile zoom efekti
       * kartın dışına taşmaz. aspect-ratio ile tutarlı
       * kart boyutları sağlanır.
       */}
            <div className="photo-card__image-container">
                <img
                    src={image}
                    alt={title}
                    className="photo-card__image"
                    loading="lazy"
                />
                {/* Kategori badge'i — görselin üzerinde konumlanır */}
                {category && (
                    <span className="photo-card__category">{category}</span>
                )}
            </div>

            {/* ─── Content Area ─── */}
            <div className="photo-card__content">
                <h3 className="photo-card__title">{title}</h3>
                <p className="photo-card__excerpt">{excerpt}</p>

                {/* ─── Meta Info ─── */}
                <div className="photo-card__meta">
                    <span className="photo-card__author">
                        <span className="photo-card__author-avatar">
                            {/* 
               * Basit avatar — yazar adının ilk harfi.
               * Sprint 5'te gerçek profil fotoğrafı eklenecek.
               */}
                            {author?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                        {author || 'Anonim'}
                    </span>
                    <span className="photo-card__date">{formattedDate}</span>
                </div>
            </div>
        </Link>
    );
}

export default PhotoCard;
