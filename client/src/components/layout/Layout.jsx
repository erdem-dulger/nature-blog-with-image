/* ==========================================================================
   Layout Component — Sayfa Yapısı Wrapper'ı
   ==========================================================================
   Bu component, React Router'ın "Layout Route" pattern'idir.
   Outlet component'i, iç içe geçmiş (nested) route'ların render
   edildiği noktayı belirler — bir nevi "slot" veya "placeholder"dır.
   
   Bu yapı sayesinde:
   - Navbar ve Footer her sayfada otomatik olarak render edilir
   - Her sayfa component'i sadece kendi içeriğine odaklanır
   - DRY prensibi uygulanır (Don't Repeat Yourself)
   - Layout değişikliği tek bir yerden yapılır
   
   min-height: calc(100vh - navbar-height) ile main alanı en az
   viewport yüksekliği kadar olur — footer her zaman sayfanın
   altında kalır (sticky footer pattern).
   ========================================================================== */

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import './Layout.css';

function Layout() {
    return (
        <div className="layout">
            {/* 
       * Navbar — sabit pozisyonlu, her zaman görünür.
       * padding-top: var(--navbar-height) ile content'in
       * navbar'ın altına girmesi engellenir.
       */}
            <Navbar />

            {/* 
       * Main Content Area — Outlet component'i, aktif child
       * route'un component'ini burada render eder.
       * Örneğin: /gallery URL'i → <Gallery /> component'i
       * bu <Outlet /> yerine render edilir.
       */}
            <main className="layout__main">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}

export default Layout;
