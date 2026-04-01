/* ==========================================================================
   Register Page — Kayıt Sayfası
   ==========================================================================
   Yeni kullanıcı kayıt formu. Login sayfasıyla aynı controlled component
   pattern'ini kullanır, ek olarak isim ve şifre tekrar alanları vardır.
   
   VALIDATION KURALLARI:
   - Ad Soyad: Boşluk kontrolü, minimum 2 karakter
   - E-posta: Format kontrolü (regex)
   - Şifre: Minimum 6 karakter
   - Şifre Tekrar: İlk şifre ile eşleşme kontrolü
   
   Bu form Sprint 5'te backend /api/auth/register endpoint'ine
   bağlanacak ve başarılı kayıt sonrası otomatik login yapılacak.
   ========================================================================== */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import './Auth.css';
import './LoginError.css';

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [backendError, setBackendError] = useState('');

    const { register: registerUser } = useAuth();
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
     * Kapsamlı validation fonksiyonu — tüm alanları kontrol eder.
     * Her alan için birden fazla kural olabilir (chain validation).
     * İlk eşleşen hata gösterilir — kullanıcı aynı anda çok fazla
     * hata mesajıyla bunaltılmaz.
     */
    const validate = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Ad soyad gereklidir';
        } else if (formData.name.trim().length < 2) {
            newErrors.name = 'Ad soyad en az 2 karakter olmalıdır';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'E-posta adresi gereklidir';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Geçerli bir e-posta adresi giriniz';
        }

        if (!formData.password) {
            newErrors.password = 'Şifre gereklidir';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Şifre en az 6 karakter olmalıdır';
        }

        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Şifre tekrarı gereklidir';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Şifreler eşleşmiyor';
        }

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

        setIsLoading(true);
        try {
            const result = await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            if (result.success) {
                navigate('/');
            } else {
                setBackendError(result.message);
            }
        } catch (error) {
            setBackendError('Kayıt oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth section">
            <div className="auth__container">
                <div className="auth__card animate-fade-in">
                    <div className="auth__header">
                        <span className="auth__icon">🌿</span>
                        <h1 className="auth__title">Hesap Oluşturun</h1>
                        <p className="auth__subtitle">Doğa topluluğumuza katılın</p>
                    </div>

                    <form className="auth__form" onSubmit={handleSubmit} noValidate>
                        {backendError && <div className="login__error">{backendError}</div>}
                        <Input
                            label="Ad Soyad"
                            id="register-name"
                            name="name"
                            type="text"
                            placeholder="Adınız Soyadınız"
                            value={formData.name}
                            onChange={handleChange}
                            error={errors.name}
                            autoComplete="name"
                        />

                        <Input
                            label="E-posta Adresi"
                            id="register-email"
                            name="email"
                            type="email"
                            placeholder="ornek@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            autoComplete="email"
                        />

                        <Input
                            label="Şifre"
                            id="register-password"
                            name="password"
                            type="password"
                            placeholder="En az 6 karakter"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            autoComplete="new-password"
                        />

                        <Input
                            label="Şifre Tekrar"
                            id="register-confirm-password"
                            name="confirmPassword"
                            type="password"
                            placeholder="Şifrenizi tekrar girin"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            error={errors.confirmPassword}
                            autoComplete="new-password"
                        />

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            fullWidth
                            isLoading={isLoading}
                        >
                            Kayıt Ol
                        </Button>
                    </form>

                    <div className="auth__footer">
                        <p>
                            Zaten hesabınız var mı?{' '}
                            <Link to="/login" className="auth__footer-link">Giriş Yapın</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
