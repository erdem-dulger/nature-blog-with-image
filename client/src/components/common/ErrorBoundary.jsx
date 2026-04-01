import React from 'react';
import Button from '../ui/Button';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary section">
                    <div className="container">
                        <div className="error-boundary__content animate-fade-in">
                            <span className="error-boundary__icon">⚠️</span>
                            <h1 className="error-boundary__title">Bir Şeyler Yanlış Gitti</h1>
                            <p className="error-boundary__text">
                                Uygulama yüklenirken beklenmedik bir hata oluştu.
                                Lütfen sayfayı yenilemeyi deneyin.
                            </p>
                            <Button
                                variant="primary"
                                onClick={() => window.location.reload()}
                            >
                                Sayfayı Yenile
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
