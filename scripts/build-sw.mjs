/**
 * COMPILA O SERVICE WORKER E INJETA O PRECACHE
 * ----------------------------------------------------------------
 * Roda DEPOIS do `vite build` (ver o script "build" no package.json).
 *
 * 1) esbuild empacota `src/sw.ts` (com os módulos workbox embutidos) num
 *    service worker clássico, deixando `self.__WB_MANIFEST` como marcador.
 * 2) trocamos esse marcador pela lista de tudo que o build gerou em `dist/`,
 *    cada arquivo com uma "revisão" (md5 do conteúdo). Assim o precache se
 *    renova sozinho quando um arquivo muda: acabou a versão de cache na mão.
 *
 * Por que à mão e não com vite-plugin-pwa / workbox-build: os dois empacotam o
 * SW com o rollup, e nesta máquina o binário nativo do rollup é bloqueado pela
 * política de Controle de Aplicativo do Windows quando recarregado num processo
 * separado (o build principal do Vite funciona; o do SW, não — e só importar o
 * workbox-build já dispara o bloqueio). O esbuild usa um subprocesso próprio e
 * não sofre isso; a injeção do manifesto é só substituição de texto.
 */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(raiz, 'dist');
const temporario = path.join(os.tmpdir(), 'ibnm-sw-src.js');
const MAX_BYTES = 3_000_000;
const EXTENSOES = /\.(?:js|css|html|webmanifest|png|svg|ico|woff2)$/i;

/** Lista recursivamente todos os arquivos de uma pasta. */
async function listarArquivos(pasta) {
  const encontrados = [];
  for (const nome of await readdir(pasta)) {
    const caminho = path.join(pasta, nome);
    const info = await stat(caminho);
    if (info.isDirectory()) encontrados.push(...(await listarArquivos(caminho)));
    else encontrados.push(caminho);
  }
  return encontrados;
}

// 1) empacota o SW (TypeScript → JS clássico, com o workbox embutido)
await build({
  entryPoints: [path.join(raiz, 'src/sw.ts')],
  outfile: temporario,
  bundle: true,
  format: 'iife',
  target: 'es2020',
  platform: 'browser',
  minify: true,
  legalComments: 'none',
});

// 2) monta o precache (url + revisão) a partir do que foi gerado em dist/
const manifesto = [];
let bytes = 0;
for (const arquivo of await listarArquivos(dist)) {
  if (!EXTENSOES.test(arquivo)) continue;
  if (/[\\/]sw\.js(?:\.map)?$/.test(arquivo)) continue; // o próprio SW não entra
  const conteudo = await readFile(arquivo);
  if (conteudo.length > MAX_BYTES) continue;
  bytes += conteudo.length;
  manifesto.push({
    url: path.relative(dist, arquivo).split(path.sep).join('/'),
    revision: createHash('md5').update(conteudo).digest('hex'),
  });
}

// 3) injeta o manifesto no marcador e grava o SW final
let codigo = await readFile(temporario, 'utf8');
if (!codigo.includes('self.__WB_MANIFEST')) {
  throw new Error('Marcador self.__WB_MANIFEST não encontrado no SW compilado.');
}
codigo = codigo.replace('self.__WB_MANIFEST', JSON.stringify(manifesto));
await writeFile(path.join(dist, 'sw.js'), codigo);
await rm(temporario, { force: true });

console.log(`SW: ${manifesto.length} arquivos no precache (${(bytes / 1024 / 1024).toFixed(2)} MiB) → dist/sw.js`);
