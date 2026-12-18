// AJ COFFEE HOUSE — Lightweight Service Worker for Android & iOS PWA Install
const CACHE_NAME = 'aj-coffee-pwa-v5-1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Always fetch fresh network data (live Supabase & Vercel updates)
  event.respondWith(fetch(event.request));
});
