/* ==========================================================================
   ProtectedRoute — Yetkilendirme Korumalı Route Bileşeni
   ==========================================================================
   Sadece giriş yapmış kullanıcıların erişebileceği sayfaları korur.
   
   MANTIK:
   1. useAuth hook'u ile isAuthenticated durumunu kontrol eder.
   2. Giriş yapılmışsa children bileşenlerini (veya Outlet) render eder.
   3. Giriş yapılmamışsa <Navigate> ile kullanıcıyı login sayfasına yönlendirir.
   
   STATE PERSISTENCE:
   replace: true -> Yönlendirme işlemini history'e eklemez, böylece
   kullanıcı geri tuşuna bastığında tekrar login sayfasına dönmez.
   ========================================================================== */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    // Yükleme sırasında (token kontrolü) hiçbir şey gösterme veya spinner göster
    if (loading) {
        return null;
    }

    /*
     * Giriş yapılmamışsa login sayfasına yönlendir.
     * state={{ from: location }} -> Kullanıcının hangi sayfadan
     * gelmeye çalıştığını kaydeder. Giriş başarılı olduktan sonra
     * kaldığı yerden devam etmesi için kullanılır.
     */
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;
