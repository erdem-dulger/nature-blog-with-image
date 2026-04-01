/* ==========================================================================
   Post Service — Blog Gönderisi API Katmanı
   ========================================================================== */

import API from './api';

const postService = {
    /*
     * getAllPosts(params) — Tüm gönderileri getir.
     * params: { page, limit, category, search }
     * Returns: response.data
     */
    getAllPosts: async (params = {}) => {
        const response = await API.get('/posts', { params });
        return response.data;
    },

    /*
     * getPost(id) — Tekil gönderi; raw Axios response döndürür
     * böylece caller farklı response şekillerine uyum sağlayabilir.
     */
    getPost: async (id) => {
        return await API.get(`/posts/${id}`);
    },

    /*
     * createPost(formData) — Yeni gönderi oluştur (multipart/form-data).
     * Returns: response.data
     */
    createPost: async (formData) => {
        const response = await API.post('/posts', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /*
     * updatePost(id, formData) — Gönderi güncelle (multipart/form-data).
     */
    updatePost: async (id, formData) => {
        const response = await API.put(`/posts/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    /*
     * deletePost(id) — Gönderi sil.
     */
    deletePost: async (id) => {
        const response = await API.delete(`/posts/${id}`);
        return response.data;
    },

    /*
     * toggleLike(id) — Beğeni ekle/çıkar.
     */
    toggleLike: async (id) => {
        const response = await API.put(`/posts/${id}/like`);
        return response.data;
    },

    /*
     * getUserPosts(userId) — Belirli kullanıcının gönderilerini getir.
     */
    getUserPosts: async (userId) => {
        const response = await API.get(`/posts/user/${userId}`);
        return response.data;
    },
};

export default postService;