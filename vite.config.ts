import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.svg',
        'brand/logo-square.svg',
        'brand/logo-horizontal.svg',
        'brand/logo-horizontal-light.svg',
        'brand/logo-mark.svg',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'offline.html'
      ],
      manifest: {
        name: 'BẾP NHÀ – Tiệm bánh & đồ ăn vặt',
        short_name: 'BẾP NHÀ',
        description: 'Một chút ngọt ngào, một chút thân quen. Tiệm bánh & đồ ăn vặt tại Yên Nguyên, Tuyên Quang.',
        theme_color: '#38251D',
        background_color: '#FFF8EF',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/?source=pwa',
        lang: 'vi',
        categories: ['food', 'shopping'],
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/icons/icon-512-maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/__/, /^\/downloads\//, /\.mobileconfig$/],
        runtimeCaching: [
          {
            // Never intercept iOS .mobileconfig profile downloads (must hit server with application/x-apple-aspen-config)
            urlPattern: /\.mobileconfig$/i,
            handler: 'NetworkOnly'
          },
          {
            // Cache Google Fonts stylesheets & font files
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'bepnha-fonts',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Cache public product images from Firebase Storage
            urlPattern: /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/.*\/o\/products.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'bepnha-product-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 14
              }
            }
          },
          {
            // Explicitly NEVER cache Firestore, Auth, or Cloud Functions responses
            urlPattern: /^https:\/\/(firestore|identitytoolkit|securetoken|.*cloudfunctions)\.googleapis\.com\/.*/i,
            handler: 'NetworkOnly'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage', 'firebase/functions']
        }
      }
    }
  }
});
