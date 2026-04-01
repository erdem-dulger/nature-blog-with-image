/* ==========================================================================
   NotFound Page — 404 Hata Sayfası
   ==========================================================================
   Tanımsız URL'ler için kullanıcı dostu bir 404 sayfası.
   
   İyi bir 404 sayfası:
   - Kullanıcıyı bilgilendirir (sayfa bulunamadı)
   - Ana sayfaya veya önemli sayfalara yönlendirme sunar
   - Marka kimliği ve ton ile tutarlıdır
   - SEO açısından uygun HTTP status kodu döner (server-side)
   
   Bu sayfa, kullanıcının kaybolduğunu hissetmeden uygulamanın
   diğer bölümlerine yönlenmesini sağlar.
   ========================================================================== */

import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import './NotFound.css';

function NotFound() {
    return (
        <div className="not-found section">
            <div className="not-found__content">
                {/* Büyük dekoratif 404 sayısı */}
                <span className="not-found__code">404</span>

                <h1 className="not-found__title">Sayfa Bulunamadı</h1>

                <p className="not-found__text">
                    Aradığınız sayfa kaldırılmış, adı değiştirilmiş veya
                    geçici olarak kullanılamıyor olabilir. Belki doğada kaybolmak
                    istiyorsunuzdur? 🌲
                </p>

                <div className="not-found__actions">
                    <Link to="/">
                        <Button variant="primary" size="lg">
                            Ana Sayfaya Dön
                        </Button>
                    </Link>
                    <Link to="/gallery">
                        <Button variant="outline" size="lg">
                            Galeriyi Keşfet
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default NotFound;
