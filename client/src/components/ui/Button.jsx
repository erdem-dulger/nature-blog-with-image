/* ==========================================================================
   Button Component — Yeniden Kullanılabilir Buton UI Elementi
   ==========================================================================
   Bu component, uygulama genelinde tutarlı buton stillerini sağlar.
   "Composition over inheritance" prensibine uygun olarak, farklı
   buton varyantları (primary, secondary, outline, ghost, danger)
   prop'lar ile kontrol edilir.
   
   NEDEN REUSABLE COMPONENT?
   - Tek noktadan stil yönetimi (DRY prensibi)
   - Tutarlı kullanıcı deneyimi
   - A11y (accessibility) standartlarının merkezi uygulanması
   - Kolay tema değişikliği
   
   PROP PATTERN:
   - variant: Butonun görsel stilini belirler
   - size: Boyut varyasyonu (sm, md, lg)
   - fullWidth: Tam genişlik modunu aktifleştirir
   - isLoading: Yükleme durumunda spinner gösterir ve tıklamayı engeller
   - ...props: Spread operator ile tüm native button prop'ları desteklenir
   ========================================================================== */

import './Button.css';

function Button({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    isLoading = false,
    className = '',
    disabled = false,
    ...props
}) {
    /*
     * CSS class composition — birden fazla class'ı dinamik olarak
     * birleştirmek için template literal kullanılır.
     * filter(Boolean) ile falsy değerler temizlenir,
     * join(' ') ile boşlukla birleştirilir.
     * Bu pattern, className utility kütüphanelerine (clsx, classnames)
     * ihtiyaç duymadan temiz class yönetimi sağlar.
     */
    const classes = [
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        fullWidth && 'btn--full',
        isLoading && 'btn--loading',
        className,
    ].filter(Boolean).join(' ');

    return (
        <button
            className={classes}
            disabled={disabled || isLoading}
            {...props}
        >
            {/* 
       * Loading spinner — isLoading true olduğunda buton metninin
       * yanında dönen bir animasyon gösterilir. CSS'te @keyframes spin
       * ile tanımlanır. Disabled state ile birlikte çalışarak
       * form double-submit'i önler.
       */}
            {isLoading && <span className="btn__spinner" aria-hidden="true" />}
            <span className={`btn__content ${isLoading ? 'btn__content--hidden' : ''}`}>
                {children}
            </span>
        </button>
    );
}

export default Button;
