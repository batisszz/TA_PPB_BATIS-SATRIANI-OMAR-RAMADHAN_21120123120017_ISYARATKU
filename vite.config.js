import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      
      // 1. Pastikan 'isyaratkuu.png' masuk sini agar bisa muncul saat OFFLINE
      includeAssets: [
        'favicon.ico', 
        'apple-touch-icon.png', 
        'masked-icon.svg', 
        'isyaratkuu.png' 
      ],

      manifest: {
        name: 'Isyaratku: Belajar Bahasa Isyarat',
        short_name: 'Isyaratku',
        description: 'Aplikasi belajar bahasa isyarat dengan gamifikasi seru!',
        theme_color: '#FFFDD0', // Warna Cream sesuai tema
        background_color: '#FFFDD0',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        orientation: 'portrait',
        icons: [
          {
            src: 'pwa-192x192.png', // Pastikan kamu sudah convert isyaratkuu.png ke ukuran ini
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png', // Pastikan kamu sudah convert isyaratkuu.png ke ukuran ini
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },

      // 2. Konfigurasi Caching & Update
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'], // Cache semua file ini
        cleanupOutdatedCaches: true, // Hapus cache versi lama otomatis
        clientsClaim: true,          // Service Worker langsung aktif
        skipWaiting: true            // Tidak perlu menunggu tab ditutup untuk update
      },

      // 3. Agar bisa test PWA di localhost
      devOptions: {
        enabled: true,
        type: 'module',
      },
    })
  ],
})