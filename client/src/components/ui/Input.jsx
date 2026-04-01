/* ==========================================================================
   Input Component — Form Input UI Elementi
   ==========================================================================
   Bu component, tüm form alanlarını (text, email, password, textarea)
   tek bir yeniden kullanılabilir component üzerinden yönetir.
   
   CONTROLLED COMPONENT PATTERN:
   React'ta form elementleri "controlled" olarak kullanılır — yani
   input'un değeri component state'inde tutulur ve onChange ile güncellenir.
   Bu yaklaşım:
   - Form validation'ı kolaylaştırır
   - Input değerini istediğimiz zaman programatik olarak değiştirebiliriz
   - Form submit sırasında DOM'dan değer okumaya gerek kalmaz
   
   ERROR STATE:
   error prop'u ile validation hatası gösterilir. Hata mesajı input'un
   altında kırmızı renkte görüntülenir ve input border'ı kırmızıya döner.
   Bu pattern, kullanıcıya anlık görsel geri bildirim sağlar.
   ========================================================================== */

import './Input.css';

function Input({
    label,
    error,
    type = 'text',
    id,
    className = '',
    // textarea prop'u true olduğunda <input> yerine <textarea> render edilir
    textarea = false,
    ...props
}) {
    /*
     * Dinamik element seçimi — textarea prop'una göre
     * render edilecek HTML elementi belirlenir.
     * Bu pattern, "polymorphic component" olarak bilinir.
     * Tag değişkenine atanan string, JSX'te component olarak kullanılabilir.
     */
    const Tag = textarea ? 'textarea' : 'input';

    return (
        <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
            {/* 
       * Label — htmlFor attribute'u ile input'a bağlanır.
       * Bu accessibility (a11y) açısından kritiktir — screen reader'lar
       * label-input ilişkisini bu attribute sayesinde anlar.
       */}
            {label && (
                <label htmlFor={id} className="input-group__label">
                    {label}
                </label>
            )}

            <Tag
                id={id}
                type={!textarea ? type : undefined}
                className={`input-group__field ${textarea ? 'input-group__field--textarea' : ''}`}
                {...props}
            />

            {/* 
       * Error Message — koşullu render (conditional rendering).
       * error prop'u truthy olduğunda hata mesajı gösterilir.
       * role="alert" screen reader'lara bu mesajın önemli olduğunu bildirir.
       */}
            {error && (
                <span className="input-group__error" role="alert">
                    {error}
                </span>
            )}
        </div>
    );
}

export default Input;
