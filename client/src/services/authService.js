/* ==========================================================================
   Auth Service — Kimlik Doğrulama API Katmanı
   ==========================================================================
   Kayıt, giriş ve profil bilgilerini getiren servis metodlarını içerir.
   Bu modül sadece API isteklerini yapar, state ile ilgilenmez.
   ========================================================================== */

import API from './api';

const authService = {
    /*
     * register(userData) — Yeni kullanıcı kaydı.
     * payload: { name, email, password }
     */
    register: async (userData) => {
        const response = await API.post('/auth/register', userData);
        return response.data;
    },

    /*
     * login(credentials) — Kullanıcı girişi.
     * payload: { email, password }
     */
    login: async (credentials) => {
        const response = await API.post('/auth/login', credentials);
        return response.data;
    },

    /*
     * getMe() — Mevcut kullanıcının (token sahibi) bilgilerini getir.
     */
    getMe: async () => {
        const response = await API.get('/auth/me');
        return response.data;
    },

    /*
     * updateProfile(userData) — Profil bilgilerini güncelle.
     */
    updateProfile: async (userData) => {
        const response = await API.put('/auth/me', userData);
        return response.data;
    },
};

export default authService;
