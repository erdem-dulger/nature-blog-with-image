/* ==========================================================================
   Main Entry Point — React Application Bootstrap
   ==========================================================================
   Bu dosya React uygulamasının başlangıç noktasıdır. ReactDOM.createRoot()
   metodu, React 18'in Concurrent Mode özelliklerini etkinleştirir.
   
   StrictMode wrapper'ı development'ta:
   - Beklenmedik side-effect'leri tespit eder
   - Deprecated API kullanımlarını uyarır
   - Component'leri iki kez render ederek pür fonksiyon olup olmadığını kontrol eder
   
   Bu dosya aynı zamanda global CSS'i import eder — tüm CSS custom property'leri
   ve reset stilleri burada yüklenir ve tüm component tree'ye uygulanır.
   ========================================================================== */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

/*
 * createRoot API'si React 18 ile gelen yeni rendering pipeline'ını başlatır.
 * Eski ReactDOM.render()'dan farklı olarak, concurrent features
 * (Suspense, startTransition, useDeferredValue) desteği sağlar.
 * Bu production uygulamasında Suspense ile lazy loading kullanılacaktır.
 */
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AuthProvider>
            <ToastProvider>
                <App />
            </ToastProvider>
        </AuthProvider>
    </StrictMode>
);
