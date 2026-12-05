/// <reference lib="webworker" />
/**
 * SERVICE WORKER DO APP (fonte)
 * ----------------------------------------------------------------
 * O vite-plugin-pwa compila este arquivo para `dist/sw.js` e injeta em
 * `self.__WB_MANIFEST` a lista de tudo que o build gerou — cada arquivo com
 * uma "revisão" (hash). Assim o cache se renova sozinho quando um arquivo muda:
 * acabou o controle de versão de cache na mão (antes: bumpar CACHE no sw.js,
 * APP_V no index.html e manter a lista CORE na unha).
 *
 * O que foi preservado do service worker antigo:
 *  - as notificações na barra do celular (Web Push) e o clique nelas, com o
 *    MESMO contrato que o `push.js` legado espera (postMessage {tipo:'abrir'}
 *    e abertura em `./?n=<link>`);
 *  - o cache próprio das fotos de perfil do Supabase e das partituras/intros.
 */
import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

// Entra em vigor assim que instala e assume o controle das abas já abertas.
self.skipWaiting();
clientsClaim();

// Precache de tudo que o build gerou (index.html, bundle do React, legado/*.js,
// ícones). A lista com revisões vem do vite-plugin-pwa.
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Qualquer navegação abre o index.html (o app roda tudo a partir dele).
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

// Limpa o cache do app antigo (mmibnm-v*) ao atualizar; a das fotos é mantida.
self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) => Promise.all(chaves.filter((k) => /^mmibnm-v/.test(k)).map((k) => caches.delete(k)))),
  );
});

// Fotos de perfil do Supabase: guardadas no aparelho (não rebaixam a cada abertura).
registerRoute(
  ({ url }) => /supabase\.co$/.test(url.hostname) && url.pathname.includes('/storage/v1/object/public/fotos/'),
  new CacheFirst({ cacheName: 'ibnm-fotos' }),
);

// Partituras e imagens das intros: não mudam → cache primeiro.
registerRoute(
  ({ url }) =>
    url.origin === self.location.origin && (url.pathname.includes('/partituras') || url.pathname.includes('/cc-intro/')),
  new CacheFirst({ cacheName: 'ibnm-estaticos' }),
);

/* ============================================================
   NOTIFICAÇÕES NA BARRA DO CELULAR (Web Push)
   Mesmo contrato de antes, para o push.js (inscrição) seguir funcionando.
============================================================ */
interface DadosPush {
  title?: string;
  body?: string;
  id?: string;
  link?: string;
}

self.addEventListener('push', (evento) => {
  let d: DadosPush = {};
  try {
    d = evento.data ? (evento.data.json() as DadosPush) : {};
  } catch {
    d = { title: 'MM IBNM', body: evento.data ? evento.data.text() : '' };
  }
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientes) => {
      // App aberto na tela: ele mesmo mostra o aviso (som/janela).
      if (clientes.some((c) => c.visibilityState === 'visible')) return;
      return self.registration.showNotification(d.title || 'Ministério de Música IBNM', {
        body: d.body || '',
        icon: 'notif-icon-192.png',
        badge: 'badge-96.png',
        tag: d.id ? 'ibnm-' + d.id : undefined,
        renotify: true,
        vibrate: [80, 40, 80],
        data: { link: d.link || '' },
      } as NotificationOptions);
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const link = (evento.notification.data && evento.notification.data.link) || '';
  const url = './' + (link ? '?n=' + encodeURIComponent(link) : '');
  evento.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientes) => {
      for (const cliente of clientes) {
        if ('focus' in cliente) {
          cliente.postMessage({ tipo: 'abrir', link });
          return cliente.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
