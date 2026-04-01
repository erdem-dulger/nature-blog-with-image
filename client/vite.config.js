/* ==========================================================================
   Vite Configuration — nature-blog Client
   ==========================================================================
   Vite, modern web projelerinde Webpack'in yerini alan son derece hızlı bir
   build tool'dur. ESBuild üzerine kuruludur ve Hot Module Replacement (HMR)
   özelliği sayesinde geliştirme sırasında anlık geri bildirim sağlar.
   
   @vitejs/plugin-react eklentisi, React'ın JSX transform'unu ve Fast Refresh
   mekanizmasını etkinleştirir. Bu sayede component'lerde yapılan değişiklikler
   state kaybı olmadan anında tarayıcıya yansır.
   
   Production build'de Rollup kullanılır — tree-shaking, code-splitting ve
   chunk optimization otomatik olarak uygulanır.
   ========================================================================== */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  /* 
   * Development server ayarları:
   * - port: 5173 (Vite default)
   * - proxy: Backend API'ye yönlendirme (Sprint 2'de aktif edilecek)
   *   Bu proxy sayesinde CORS sorunları development'ta ortadan kalkar.
   *   Frontend localhost:5173'ten, backend localhost:5000'den çalışırken
   *   /api istekleri otomatik olarak backend'e yönlendirilir.
   */
  /* 
   * Build ayarları:
   * - outDir: 'dist' (Build klasörü)
   * - sourcemap: Üretimde debug kolaylığı için true (opsiyonel)
   * - minify: 'esbuild' (hızlı ve verimli) 
   */
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          utils: ['axios'],
        }
      }
    }
  },

  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
});
