/**
 * Monta os slides de um item do setlist (cc:/hr:/música), lendo os dados dos
 * hinários pela ponte. Espelha o slidesDe/info do app antigo.
 */
import { listarMusicasDoApp, obterHinos, obterHinosDaHarpa } from '@/ponte/appAntigo';
import {
  gerarSlidesDeHarpa,
  gerarSlidesDeHino,
  gerarSlidesDeMusica,
  letraDaCifra,
  type ParteDoHino,
  type Slide,
} from '../dominio/slides';

interface HinoBruto {
  n: number;
  titulo: string;
  partes: ParteDoHino[];
}
interface MusicaBruta {
  id: string;
  titulo?: string;
  artista?: string;
  letra?: string;
  cifra?: string;
}

function acharHinoCc(numero: number): HinoBruto | undefined {
  return (obterHinos() as HinoBruto[]).find((h) => h.n === numero);
}
function acharHinoHarpa(numero: number): HinoBruto | undefined {
  return (obterHinosDaHarpa() as HinoBruto[]).find((h) => h.n === numero);
}
function acharMusica(id: string): MusicaBruta | undefined {
  return (listarMusicasDoApp() as MusicaBruta[]).find((m) => m.id === id);
}

/** As edições de cifra do ADM no Cantor (ibnm_cc_ed), como o getLine antigo. */
function lerEdicoesDoCantor(): Record<string, Record<string, string>> {
  try {
    return JSON.parse(localStorage.getItem('ibnm_cc_ed') || '{}') || {};
  } catch {
    return {};
  }
}

function escaparHtml(s: string): string {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}

/** Letra de uma música: usa m.letra; senão extrai do texto da cifra. */
function letraDaMusica(m: MusicaBruta): string {
  let txt = m.letra || '';
  if (!txt.trim() && m.cifra) {
    const d = document.createElement('div');
    d.innerHTML = /<[a-z]/i.test(m.cifra) ? m.cifra : escaparHtml(m.cifra).replace(/\n/g, '<br>');
    d.style.cssText = 'position:absolute;left:-9999px;white-space:pre-wrap';
    document.body.appendChild(d);
    txt = d.innerText;
    d.remove();
    txt = letraDaCifra(txt);
  }
  return txt;
}

/** Os slides de um item do setlist. Vazio se o item não existir. */
export function gerarSlides(id: string): Slide[] {
  id = String(id);
  if (id.indexOf('hr:') === 0) {
    const h = acharHinoHarpa(+id.slice(3));
    return h ? gerarSlidesDeHarpa(h.n, h.titulo, h.partes) : [];
  }
  if (id.indexOf('cc:') === 0) {
    const h = acharHinoCc(+id.slice(3));
    if (!h) return [];
    const edicoes = lerEdicoesDoCantor();
    const obterLinha = (pi: number, li: number): string => {
      const e = edicoes[h.n];
      const k = pi + '-' + li;
      return e && k in e ? e[k] : h.partes[pi].linhas[li];
    };
    return gerarSlidesDeHino(h.n, h.titulo, h.partes, obterLinha);
  }
  const m = acharMusica(id);
  return m ? gerarSlidesDeMusica(m.titulo || '', m.artista || '', letraDaMusica(m)) : [];
}

/** O título que aparece na barra do projetor (info(id).t do app antigo). */
export function tituloDoItem(id: string): string {
  id = String(id);
  if (id.indexOf('cc:') === 0) {
    const n = +id.slice(3);
    const h = acharHinoCc(n);
    return h ? h.n + ' · ' + h.titulo : 'Hino ' + n;
  }
  if (id.indexOf('hr:') === 0) {
    const n = +id.slice(3);
    const h = acharHinoHarpa(n);
    return h ? h.n + ' · ' + h.titulo : 'Hino Harpa ' + n;
  }
  if (id.indexOf('hcc:') === 0) {
    return 'HCC ' + id.slice(4);
  }
  const m = acharMusica(id);
  return (m && m.titulo) || '(música removida)';
}
