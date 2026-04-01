/* ==========================================================================
   Login Page — Giriş Sayfası
   ==========================================================================
   Kullanıcı giriş formu — email ve şifre ile giriş yapılır.
   
   FORM VALIDATION:
   Client-side validation uygulanır. Her input için kontrol yapılır:
   - Email: boşluk kontrolü + email format regex
   - Şifre: boşluk kontrolü + minimum uzunluk
   
   Sprint 5'te bu form backend API'ye bağlanacak ve JWT token
   alınarak AuthContext'e kaydedilecektir.
   
   CONTROLLED FORM PATTERN:
   React'ta form yönetiminin temel yaklaşımı olan controlled component
   pattern'i kullanılır. Her input'un değeri state'te tutulur ve
   onChange handler'ı ile güncellenir. Bu sayede:
   - Form değerleri her an erişilebilir
   - Validation anlık yapılabilir
   - Submit sırasında DOM'a erişmeye gerek kalmaz
   - Form state'i programatik olarak kontrol edilebilir
   
   GÜVENLIK NOTU:
   Client-side validation tek başına yeterli değildir — backend'de de
   aynı kontroller yapılmalıdır. Client-side validation yalnızca UX
   iyileştirmesi sağlar (kullanıcıya anlık geri bildirim).
   ========================================================================== */

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import './Auth.css';
import './LoginError.css';

function Login() {
    /*
     * Form state — tüm input değerleri tek bir obje içinde tutulur.
     * Bu yaklaşım, çok sayıda input olduğunda ayrı ayrı useState
     * kullanmaktan daha temiz ve yönetilebilirdir.
     */
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    /*
     * Validation errors state — her alan için hata mesajı.
     * Boş string = hata yok, doluysa hata mesajı gösterilir.
     */
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [backendError, setBackendError] = useState('');

    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    /*
     * Giriş yapıldıktan sonra yönlendirilecek sayfa.
     * Eğer kullanıcı bir sayfaya erişmeye çalışırken login'e atıldıysa
     * oraya geri döner, aksi halde ana sayfaya gider.
     */
    const from = location.state?.from?.pathname || '/';

    /*
     * Dinamik onChange handler — computed property name [name] syntax'ı
     * ile tek bir fonksiyon tüm input'ları yönetir. e.target.name ile
     * hangi input'un değiştiğini bilir ve ilgili state alanını günceller.
     * 
     * Spread operator (...prev) ile mevcut state korunur,
     * sadece değişen alan güncellenir (immutability).
     */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Input değiştiğinde ilgili hatayı temizle (UX iyileştirmesi)
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    /*
     * Form validation fonksiyonu — tüm alanları kontrol eder ve
     * hata objesini döner. Boş obje = geçerli form.
     */
    const validate = () => {
        const newErrors = {};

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

        return newErrors;
    };

    /*
     * Form submit handler — e.preventDefault() ile sayfanın
     * yenilenmesi engellenir (SPA davranışı). Validation geçerse
     * API çağrısı yapılır (Sprint 5'te eklenecek).
     */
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
            const result = await login(formData);
            if (result.success) {
                showToast('Başarıyla giriş yapıldı. Hoş geldiniz!', 'success');
                navigate(from, { replace: true });
            } else {
                setBackendError(result.message);
                showToast(result.message, 'error');
            }
        } catch (error) {
            const msg = 'Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.';
            setBackendError(msg);
            showToast(msg, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth section">
            <div className="auth__container">
                {/* ─── Auth Card ─── */}
                <div className="auth__card animate-fade-in">
                    {/* ─── Header ─── */}
                    <div className="auth__header">
                        <span className="auth__icon">🌿</span>
                        <h1 className="auth__title">Hoş Geldiniz</h1>
                        <p className="auth__subtitle">Hesabınıza giriş yapın</p>
                    </div>

                    {/* ─── Form ─── */}
                    <form className="auth__form" onSubmit={handleSubmit} noValidate>
                        {backendError && <div className="login__error">{backendError}</div>}
                        <Input
                            label="E-posta Adresi"
                            id="login-email"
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
                            id="login-password"
                            name="password"
                            type="password"
                            placeholder="Şifrenizi girin"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            autoComplete="current-password"
                        />

                        <div className="auth__forgot">
                            <a href="#" className="auth__forgot-link">Şifrenizi mi unuttunuz?</a>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            size="lg"
                            fullWidth
                            isLoading={isLoading}
                        >
                            Giriş Yap
                        </Button>
                    </form>

                    {/* ─── Footer ─── */}
                    <div className="auth__footer">
                        <p>
                            Hesabınız yok mu?{' '}
                            <Link to="/register" className="auth__footer-link">Kayıt Olun</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
