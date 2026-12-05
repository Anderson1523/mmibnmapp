/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

/**
 * Configuração do Vite (o programa que junta e otimiza o código).
 *
 * base: './'  → os caminhos ficam relativos, então o app funciona tanto em
 *               https://usuario.github.io/mmibnmapp/ quanto em localhost.
 * public/     → tudo que está lá (código antigo, ícones) é copiado sem
 *               alteração para o site final.
 *
 * O service worker (PWA) NÃO é feito aqui: ele é compilado depois do build,
 * por `scripts/build-sw.mjs` (esbuild + workbox-build). Ver o comentário
 * naquele arquivo para o porquê de não usar o nested-build do vite-plugin-pwa.
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 8013 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.teste.ts', 'src/**/*.teste.tsx'],
  },
});
