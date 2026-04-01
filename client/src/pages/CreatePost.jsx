/* ==========================================================================
   CreatePost Page — Yeni Gönderi Oluşturma Sayfası
   ==========================================================================
   Bu sayfa, yeni bir blog gönderisi oluşturmak için form sunar.
   Başlık, kategori seçimi, içerik ve görsel yükleme alanlarını içerir.
   
   FORM MIMARISI:
   Controlled component pattern ile tüm form alanları state'te tutulur.
   
   IMAGE PREVIEW:
   FileReader API ile seçilen görsel dosyası base64'e dönüştürülür ve
   <img> elementinde önizleme olarak gösterilir. Bu, kullanıcıya dosyayı
   yüklemeden önce görsel kontrolü yapma imkanı verir.
   
   Sprint 4'te backend'e multer ile görsel yükleme desteklenecek.
   Sprint 5'te bu form API'ye bağlanarak gerçek veri kaydedecek.
   ========================================================================== */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import postService from '../services/postService';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import './CreatePost.css';
import './LoginError.css';

const CATEGORIES = ['Manzara', 'Yaban Hayatı', 'Orman', 'Su', 'Keşif', 'Makro', 'Gece'];

function CreatePost() {
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        content: '',
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [backendError, setBackendError] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);

    const { showToast } = useToast();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    /*
     * Image upload handler — File API ile dosya objesi alınır.
     * FileReader.readAsDataURL() ile dosya base64 string'e çevrilir.
     * Bu string <img src> attribute'unda kullanılarak önizleme gösterilir.
     * 
     * Dosya boyutu kontrolü (5MB limit) — büyük dosyaların
     * client'ta işlenmesini ve backend'e gönderilmesini engeller.
     * Backend'de de aynı kontrol yapılacaktır (defense in depth).
     */
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Dosya boyutu kontrolü — 5MB
            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({ ...prev, image: 'Dosya boyutu 5MB\'dan az olmalıdır' }));
                return;
            }

            // Dosya türü kontrolü
            if (!file.type.startsWith('image/')) {
                setErrors(prev => ({ ...prev, image: 'Sadece görsel dosyalar yüklenebilir' }));
                return;
            }

            setImageFile(file);
            setErrors(prev => ({ ...prev, image: '' }));

            // FileReader ile base64 preview oluştur
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = 'Başlık gereklidir';
        if (!formData.category) newErrors.category = 'Kategori seçiniz';
        if (!formData.content.trim()) newErrors.content = 'İçerik gereklidir';
        if (formData.content.trim().length < 50) newErrors.content = 'İçerik en az 50 karakter olmalıdır';
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setBackendError('');
        const newErrors = validate();

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        /* ─── FormData Oluşturma ─── */
        /*
         * Dosya yükleme (image) olduğu için JSON yerine FormData kullanılır.
         * 'image' field'ı multer konfigürasyonuyla (server) uyumlu olmalıdır.
         */
        const formDataPayload = new FormData();
        formDataPayload.append('title', formData.title);
        formDataPayload.append('category', formData.category);
        formDataPayload.append('content', formData.content);
        if (imageFile) {
            formDataPayload.append('image', imageFile);
        }

        setIsLoading(true);
        try {
            const response = await postService.createPost(formDataPayload);
            if (response.status === 'success') {
                showToast('Gönderiniz başarıyla yayınlandı!', 'success');
                navigate('/gallery');
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Gönderi paylaşılırken bir hata oluştu.';
            setBackendError(msg);
            showToast(msg, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    /*
     * Görsel önizleme kaldırma — kullanıcı seçtiği görseli
     * iptal edebilir. State sıfırlanır ve file input temizlenir.
     */
    const removeImage = () => {
        setImagePreview(null);
        setImageFile(null);
    };

    return (
        <div className="create-post section">
            <div className="container">
                <div className="create-post__card animate-fade-in">
                    {/* ─── Header ─── */}
                    <div className="create-post__header">
                        <h1 className="create-post__title">Yeni Gönderi Oluştur</h1>
                        <p className="create-post__subtitle">
                            Doğada keşfettiğiniz anları topluluğumuzla paylaşın
                        </p>
                    </div>

                    {/* ─── Form ─── */}
                    <form className="create-post__form" onSubmit={handleSubmit} noValidate>
                        {backendError && <div className="login__error">{backendError}</div>}
                        <Input
                            label="Başlık"
                            id="post-title"
                            name="title"
                            type="text"
                            placeholder="Gönderinize çarpıcı bir başlık verin"
                            value={formData.title}
                            onChange={handleChange}
                            error={errors.title}
                        />

                        {/* Kategori seçimi — native select element */}
                        <div className={`input-group ${errors.category ? 'input-group--error' : ''}`}>
                            <label htmlFor="post-category" className="input-group__label">
                                Kategori
                            </label>
                            <select
                                id="post-category"
                                name="category"
                                className="input-group__field create-post__select"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                <option value="">Kategori seçin</option>
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            {errors.category && (
                                <span className="input-group__error" role="alert">
                                    {errors.category}
                                </span>
                            )}
                        </div>

                        {/* Görsel upload alanı */}
                        <div className="create-post__image-upload">
                            <label className="input-group__label">Kapak Görseli</label>

                            {imagePreview ? (
                                <div className="create-post__preview">
                                    <img src={imagePreview} alt="Önizleme" className="create-post__preview-img" />
                                    <button
                                        type="button"
                                        className="create-post__preview-remove"
                                        onClick={removeImage}
                                    >
                                        ✕ Kaldır
                                    </button>
                                </div>
                            ) : (
                                <label className="create-post__dropzone" htmlFor="post-image">
                                    <span className="create-post__dropzone-icon">📷</span>
                                    <span className="create-post__dropzone-text">
                                        Görsel yüklemek için tıklayın
                                    </span>
                                    <span className="create-post__dropzone-hint">
                                        JPG, PNG veya WebP • Maks. 5MB
                                    </span>
                                    <input
                                        type="file"
                                        id="post-image"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="create-post__file-input"
                                    />
                                </label>
                            )}
                            {errors.image && (
                                <span className="input-group__error" role="alert">
                                    {errors.image}
                                </span>
                            )}
                        </div>

                        <Input
                            label="İçerik"
                            id="post-content"
                            name="content"
                            textarea
                            placeholder="Hikayenizi yazın... Doğada ne gördünüz, ne hissettiniz?"
                            value={formData.content}
                            onChange={handleChange}
                            error={errors.content}
                        />

                        <div className="create-post__actions">
                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                isLoading={isLoading}
                            >
                                Gönderi Yayınla
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="lg"
                                onClick={() => {
                                    setFormData({ title: '', category: '', content: '' });
                                    setImagePreview(null);
                                    setErrors({});
                                }}
                            >
                                Sıfırla
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default CreatePost;
