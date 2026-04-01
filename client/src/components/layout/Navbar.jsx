/* ==========================================================================
   Navbar Component — Ana Navigasyon Çubuğu
   ==========================================================================
   Bu component, uygulamanın üst kısmında sabit olarak duran (sticky)
   navigasyon çubuğunu oluşturur. Responsive tasarım prensiplerine uygun
   olarak mobilde hamburger menü, desktop'ta yatay link listesi gösterir.
   
   GLASSMORPHISM EFEKTI:
   backdrop-filter: blur() ve yarı saydam arka plan kullanılarak modern
   bir cam efekti elde edilir. Bu teknik, iOS ve macOS tasarım dilinden
   ilham alır ve premium bir görünüm sağlar.
   
   SCROLL DETECTION:
   window.scrollY > 20 kontrolü ile scroll edildiğinde navbar'a ek
   gölge ve opaklık eklenir. Bu animasyon, kullanıcıya sayfa konumu
   hakkında görsel geri bildirim verir.
   
   STATE MANAGEMENT:
   - isOpen: Mobil menünün açık/kapalı durumu
   - isScrolled: Scroll pozisyonuna göre stil değişimi
   ========================================================================== */

import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';
import './NavbarUser.css';

function Navbar() {
    /*
     * useState hook'u — React'ın fonksiyonel component'lerde state yönetimi
     * için kullandığı temel hook. Destructuring ile [state, setter] çifti döner.
     * Her setter çağrısı, component'in yeniden render edilmesini tetikler.
     */
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    /*
     * useEffect hook'u — Side effect'ler (DOM manipülasyonu, event listener,
     * API çağrıları) için kullanılır. İkinci parametre (dependency array)
     * boş array [] olduğunda sadece mount'ta çalışır — componentDidMount'un
     * fonksiyonel karşılığıdır.
     * 
     * Cleanup fonksiyonu (return içindeki) component unmount olduğunda
     * event listener'ı kaldırır — memory leak'i önler.
     */
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    /*
     * toggleMenu — Hamburger menü butonu tıklandığında çağrılır.
     * prev => !prev pattern'i, önceki state'e göre toggle yapar.
     * Bu yaklaşım, state güncellemelerinin batch edildiği durumlarda
     * daha güvenilirdir (stale closure sorunu önlenir).
     */
    const toggleMenu = () => setIsOpen(prev => !prev);

    /*
     * closeMenu — Bir menü linki tıklandığında menüyü kapatır.
     * Mobilde kullanıcı bir sayfaya geçtiğinde menü otomatik kapanmalıdır.
     */
    const closeMenu = () => setIsOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate('/');
    };

    return (
        <nav className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`}>
            <div className="navbar__container container">
                {/* 
         * Logo — Link component'i React Router'ın client-side
         * navigasyonunu kullanır (tam sayfa yenilemesi yapmaz).
         * Bu SPA deneyiminin temelidir.
         */}
                <Link to="/" className="navbar__logo" onClick={closeMenu}>
                    <span className="navbar__logo-icon">🌿</span>
                    <span className="navbar__logo-text">NatureLens</span>
                </Link>

                {/* 
         * NavLink — aktif sayfayı otomatik olarak işaretler.
         * className prop'u fonksiyon olarak kullanıldığında
         * { isActive } parametresi ile aktif route'u belirleyebiliriz.
         * Bu sayede kullanıcı hangi sayfada olduğunu her zaman görür.
         */}
                <div className={`navbar__menu ${isOpen ? 'navbar__menu--open' : ''}`}>
                    <NavLink
                        to="/"
                        className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                        onClick={closeMenu}
                        end
                    >
                        Ana Sayfa
                    </NavLink>
                    <NavLink
                        to="/gallery"
                        className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                        onClick={closeMenu}
                    >
                        Galeri
                    </NavLink>
                    <NavLink
                        to="/create"
                        className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                        onClick={closeMenu}
                    >
                        Gönderi Oluştur
                    </NavLink>

                    {/* Auth Links — Sprint 5'te AuthContext ile koşullu render edilecek */}
                    <div className="navbar__auth">
                        {isAuthenticated ? (
                            <div className="navbar__user-info">
                                <span className="navbar__user-name">Merhaba, {user.name.split(' ')[0]}</span>
                                <button onClick={handleLogout} className="navbar__btn navbar__btn--outline">
                                    Çıkış Yap
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link to="/login" className="navbar__btn navbar__btn--outline" onClick={closeMenu}>
                                    Giriş Yap
                                </Link>
                                <Link to="/register" className="navbar__btn navbar__btn--primary" onClick={closeMenu}>
                                    Kayıt Ol
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* 
         * Hamburger Menu Button — Mobilde görünür, desktop'ta gizli.
         * aria-label ve aria-expanded ile erişilebilirlik sağlanır.
         * Screen reader'lar bu butonun amacını anlayabilir.
         */}
                <button
                    className={`navbar__hamburger ${isOpen ? 'navbar__hamburger--open' : ''}`}
                    onClick={toggleMenu}
                    aria-label="Menüyü aç/kapat"
                    aria-expanded={isOpen}
                >
                    <span className="navbar__hamburger-line"></span>
                    <span className="navbar__hamburger-line"></span>
                    <span className="navbar__hamburger-line"></span>
                </button>
            </div>
        </nav>
    );
}

export default Navbar;
