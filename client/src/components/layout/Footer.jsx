/* ==========================================================================
   Footer Component — Site Alt Bilgi Alanı
   ==========================================================================
   Footer, uygulamanın her sayfasında görünen alt bilgi bölümüdür.
   Marka bilgisi, navigasyon linkleri ve sosyal medya bağlantıları içerir.
   
   CSS Grid kullanılarak responsive bir layout oluşturulur:
   - Desktop: 3 sütunlu grid
   - Tablet: 2 sütunlu grid
   - Mobile: Tek sütun (stack)
   
   Footer genellikle "above the fold" içeriğe dahil olmadığından,
   performans üzerinde minimal etkisi vardır. Ancak SEO açısından
   önemlidir — internal linkler site crawlability'yi artırır.
   ========================================================================== */

import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
    /*
     * Mevcut yılı dinamik olarak almak — copyright notice'inde
     * her yıl manuel güncelleme gerektirmez.
     */
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer__container container">
                {/* ─── Brand Section ─── */}
                <div className="footer__brand">
                    <Link to="/" className="footer__logo">
                        <span className="footer__logo-icon">🌿</span>
                        <span className="footer__logo-text">NatureLens</span>
                    </Link>
                    <p className="footer__description">
                        Doğanın büyüleyici güzelliğini keşfedin. Her fotoğraf bir hikaye,
                        her an bir keşif. Doğa fotoğrafçılığının en güzel örnekleri burada.
                    </p>
                </div>

                {/* ─── Quick Links ─── */}
                <div className="footer__section">
                    <h4 className="footer__title">Hızlı Linkler</h4>
                    <nav className="footer__nav">
                        <Link to="/" className="footer__link">Ana Sayfa</Link>
                        <Link to="/gallery" className="footer__link">Galeri</Link>
                        <Link to="/create" className="footer__link">Gönderi Oluştur</Link>
                    </nav>
                </div>

                {/* ─── Connect ─── */}
                <div className="footer__section">
                    <h4 className="footer__title">Bağlantı</h4>
                    <nav className="footer__nav">
                        <a href="#" className="footer__link" target="_blank" rel="noopener noreferrer">Instagram</a>
                        <a href="#" className="footer__link" target="_blank" rel="noopener noreferrer">Twitter</a>
                        <a href="#" className="footer__link" target="_blank" rel="noopener noreferrer">YouTube</a>
                    </nav>
                </div>
            </div>

            {/* ─── Copyright Bar ─── */}
            <div className="footer__bottom">
                <div className="container">
                    <p className="footer__copyright">
                        © {currentYear} NatureLens. Tüm hakları saklıdır.
                        <span className="footer__heart"> Doğa sevgisiyle ❤️ yapıldı.</span>
                    </p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
