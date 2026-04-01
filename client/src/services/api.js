/* ==========================================================================
   Axios Instance — Merkezi API Konfigürasyonu
   ==========================================================================
   Tüm API isteklerini yöneten merkezi bir axios instance'ı oluşturur.
   
   NEDEN MERKEZI AXIOS?
   1. Base URL: Tüm istekler için /api/ prefix'i otomatik eklenir.
   2. Interceptors: İstek gidişinde ve dönüşünde ara işlemler yapılır.
   3. Header Yönetimi: Auth token'ları otomatik olarak eklenir.
   4. Error Handling: 401 Unauthorized gibi hatalar tek bir yerden yönetilir.
   ========================================================================== */

import axios from 'axios';

/*
 * axios.create() — Uygulama için özelleştirilmiş bir istemci üretir.
 * baseURL: Vite dev server proxy ayarlarımızla uyumlu (vite.config.js).
 * headers: Standart JSON kabul eden header.
 */
const API = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

/* ═══════════════════════════════════════════════════════════════════════════
   REQUEST INTERCEPTOR — İstek Gidişi
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * İstek gönderilmeden hemen önce çalışır.
 * Her isteğe otomatik olarak Authorization header'ı ekler.
 * localStorage'da token varsa "Bearer <token>" formatında set edilir.
 */
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/* ═══════════════════════════════════════════════════════════════════════════
   RESPONSE INTERCEPTOR — İstek Dönüşü
   ═══════════════════════════════════════════════════════════════════════════ */

/*
 * Sunucudan cevap geldiğinde (veya hata döndüğünde) çalışır.
 * 401 Unauthorized hatası gelirse (token geçersiz veya süresi dolmuş):
 * - localStorage temizlenir
 * - Kullanıcı login sayfasına yönlendirilir (window.location.href ile).
 */
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            // Token hatası varsa sayfayı yenileyerek state'i temizle veya login'e at
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default API;
