import './Toast.css';

const Toast = ({ message, type = 'info', onClose }) => {
    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };

    return (
        <div className={`toast toast--${type} animate-slide-in`}>
            <span className="toast__icon">{icons[type]}</span>
            <p className="toast__message">{message}</p>
            <button className="toast__close" onClick={onClose} aria-label="Kapat">
                ✕
            </button>
        </div>
    );
};

export default Toast;
