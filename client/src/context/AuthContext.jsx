/* ==========================================================================
   AuthContext — Global Kimlik Doğrulama Durum Yönetimi
   ==========================================================================
   React Context API kullanarak oturum bilgisini uygulamanın her yerine yayar.
   
   STATE YÖNETİMİ:
   - user: Oturum açmış kullanıcının verileri.
   - token: JWT token (localStorage'da saklanır).
   - isAuthenticated: Oturum durumu flag'i.
   - loading: İlk yüklemede token kontrolü sürerken gösterilen durum.
   
   APP MOUNT AKIŞI:
   Uygulama başladığında localStorage'da token varsa /auth/me endpoint'ine
   İstek atılır. Token geçerli ise kullanıcı verileri state'e alınır.
   Bu sayede sayfa yenilendiğinde oturum korunur.
   ========================================================================== */

import { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

/*
 * useAuth — AuthContext'e kolay erişim sağlayan custom hook.
 */
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    /* ─── İlk Yükleme (Mount) ────────────────────────────────────────── */
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await authService.getMe();
                setUser(response.data.user);
            } catch (error) {
                console.error('Session verification failed:', error);
                localStorage.removeItem('token');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, []);

    /* ─── Giriş (Login) ──────────────────────────────────────────────── */
    const login = async (credentials) => {
        try {
            const response = await authService.login(credentials);
            const { token, data } = response;

            localStorage.setItem('token', token);
            setUser(data.user);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Giriş başarısız',
            };
        }
    };

    /* ─── Kayıt (Register) ───────────────────────────────────────────── */
    const register = async (userData) => {
        try {
            const response = await authService.register(userData);
            const { token, data } = response;

            localStorage.setItem('token', token);
            setUser(data.user);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Kayıt başarısız',
            };
        }
    };

    /* ─── Çıkış (Logout) ────────────────────────────────────────────── */
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    /* ─── Context Value ─────────────────────────────────────────────── */
    const value = {
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {/* 
        Loading durumunda uygulamayı render etme — 
        sayfa yenilendiğinde "authenticated" iken kısa süreliğine
        "giriş yap" butonunun görünmesini engeller.
      */}
            {!loading ? children : (
                <div className="app-loading">
                    <div className="loading-spinner"></div>
                    <p>NatureLens yükleniyor...</p>
                </div>
            )}
        </AuthContext.Provider>
    );
};
