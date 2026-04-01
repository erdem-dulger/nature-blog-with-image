/* ==========================================================================
   App.jsx — Uygulama Kök Component'i & Route Tanımları
   ==========================================================================
   React Router v6 kullanılarak sayfa yönlendirmesi yapılır. BrowserRouter,
   HTML5 History API'sini kullanarak URL'leri yönetir — sayfa yenilemesi
   olmadan SPA (Single Page Application) navigasyonu sağlar.
   
   MİMARİ KARAR:
   Layout component'i tüm route'ları sarar — böylece Navbar ve Footer
   her sayfada tekrar render edilmez. Bu "Layout Route" pattern'i React
   Router v6'nın önerdiği yaklaşımdır ve DRY prensibini uygular.
   
   LAZY LOADING:
   Sprint 6'da React.lazy() ve Suspense ile code splitting eklenecektir.
   Şu anda tüm component'ler eager load edilir — küçük proje boyutunda
   bu kabul edilebilir, büyüdükçe lazy loading zorunlu hale gelir.
   ========================================================================== */

import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

/* Layout Components */
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/common/ErrorBoundary';
import './components/common/ErrorBoundary.css';
import ProtectedRoute from './components/ProtectedRoute';

/* Page Components - Lazy Loaded */
const Home = lazy(() => import('./pages/Home'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const CreatePost = lazy(() => import('./pages/CreatePost'));
const PostDetail = lazy(() => import('./pages/PostDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

/* Loading Component for Suspense */
const PageLoading = () => (
    <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Doğa yükleniyor...</p>
    </div>
);

function App() {
    return (
        <ErrorBoundary>
            <Router>
                <Suspense fallback={<PageLoading />}>
                    <Routes>
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="gallery" element={<Gallery />} />
                            <Route path="login" element={<Login />} />
                            <Route path="register" element={<Register />} />

                            {/* Korumalı Route'lar */}
                            <Route
                                path="create"
                                element={
                                    <ProtectedRoute>
                                        <CreatePost />
                                    </ProtectedRoute>
                                }
                            />

                            <Route path="post/:id" element={<PostDetail />} />
                            <Route path="*" element={<NotFound />} />
                        </Route>
                    </Routes>
                </Suspense>
            </Router>
        </ErrorBoundary>
    );
}

export default App;
