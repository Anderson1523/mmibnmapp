/**
 * Escolha do setlist vigente. Quem decide é a DATA, não o tipo: o setlist da
 * semana atual (segunda a domingo) é "Esta semana"; o da semana seguinte é
 * "Próxima semana"; os demais vêm por data e sobem sozinhos a cada segunda.
 * (Porte fiel do culto.js + o gancho __slSemana do extras.js, que é o que
 * realmente roda hoje.) O `escolherSetlistBase` é a reserva (quando não há
 * nenhum setlist com data válida): cai na lógica antiga de slots.
 */
import { segundaDoISO, semanasAtualEProxima, hoje } from './datas';
import { itemExiste } from './itens';
import type { LeituraDoCulto, PlaylistLegada, Setlist } from './tipos';

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

/** A chave é de um setlist extra (rascunho slx_ ou programado slq_)? */
export function ehSetlistExtra(chave: string): boolean {
  const c = String(chave || '');
  return c.indexOf('slx_') === 0 || c.indexOf('slq_') === 0;
}

/** Nomes "genéricos" de setlist (ex.: "Setlist desta semana") — baixa prioridade. */
export const NOME_GENERICO = /^\s*(set\s*list)?\s*(da|desta|de|para)?\s*(a\s+)?(semana|esta semana|pr[oó]xima semana)?\s*$/i;

/** Limpa e completa os campos de um setlist cru; null se não for válido. */
export function normalizarSetlist(cru: unknown, chave: string, leitura: LeituraDoCulto): Setlist | null {
  const x = cru as Record<string, unknown> | null | undefined;
  if (!x || typeof x !== 'object' || !Array.isArray(x.itens)) return null;
  return {
    inicio: String(x.inicio || '').slice(0, 10),
    fim: String(x.fim || '').slice(0, 10),
    itens: (x.itens as string[]).filter((id) => itemExiste(id, leitura)),
    tons: (x.tons as Record<string, number>) || {},
    youtube: String(x.youtube || ''),
    tema: String(x.tema || '').slice(0, 120),
    textoBase: String(x.textoBase || '').slice(0, 60),
    nome: String(x.nome || '').slice(0, 60),
    eventos: Array.isArray(x.eventos) && x.eventos.length ? (x.eventos as Setlist['eventos']) : null,
    chave,
  };
}

/* ----------------------- Seleção por semana (atual) --------------------- */

/** Um setlist com suas datas e a semana (segunda) a que pertence. */
export interface SetlistComData {
  chave: string;
  setlist: Setlist;
  d0: string;
  d1: string;
  semana: string;
  prioridade: number;
}

/** Datas do setlist: 1ª e última dos eventos, ou início/fim. */
export function datasDoSetlist(s: Setlist): [string, string] {
  const d = (s.eventos || [])
    .map((x) => String(x.data || '').slice(0, 10))
    .filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x))
    .sort();
  return d.length ? [d[0], d[d.length - 1]] : [s.inicio.slice(0, 10), (s.fim || s.inicio).slice(0, 10)];
}

function prioridade(chave: string, s: Setlist): number {
  if (chave === 'setlist') return 0;
  if (chave === 'setlist_prox') return 1;
  if (chave.indexOf('slq_') === 0) return 2;
  if (chave.indexOf('slx_') === 0) return NOME_GENERICO.test(s.nome || '') ? 3 : 5;
  return 9;
}

/** Todos os setlists com data válida, já com a semana e a prioridade. */
export function todosOsSetlists(leitura: LeituraDoCulto): SetlistComData[] {
  const C = leitura.config();
  return Object.keys(C)
    .filter((k) => k === 'setlist' || k === 'setlist_prox' || k.indexOf('slq_') === 0 || k.indexOf('slx_') === 0)
    .map((k): SetlistComData | null => {
      const s = normalizarSetlist(C[k], k, leitura);
      if (!s) return null;
      const [d0, d1] = datasDoSetlist(s);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d0)) return null;
      return { chave: k, setlist: s, d0, d1: d1 || d0, semana: segundaDoISO(d0), prioridade: prioridade(k, s) };
    })
    .filter((x): x is SetlistComData => !!x);
}

/** O setlist de maior prioridade de uma semana. */
export function setlistDaSemana(semana: string, todos: SetlistComData[]): SetlistComData | null {
  const l = todos.filter((x) => x.semana === semana).sort((a, b) => a.prioridade - b.prioridade || a.d0.localeCompare(b.d0));
  return l[0] || null;
}

/**
 * O setlist pedido: '' = esta semana · 'prox' = próxima semana · uma chave
 * slx_/slq_ = esse setlist. Para '' e 'prox', usa a semana (seg a dom); se não
 * houver nenhum setlist com data, cai na reserva (escolherSetlistBase).
 */
export function escolherSetlist(qual: string | undefined, leitura: LeituraDoCulto): Setlist | null {
  if (qual && qual !== 'prox') return escolherSetlistBase(qual, leitura);
  const todos = todosOsSetlists(leitura);
  if (!todos.length) return escolherSetlistBase(qual, leitura);
  const { W0, W1 } = semanasAtualEProxima();
  const x = setlistDaSemana(qual === 'prox' ? W1 : W0, todos);
  return x ? x.setlist : null;
}

/** As semanas a mostrar na raiz (W0, W1 e futuras com setlist) + os anteriores. */
export function listarSetlistsPorSemana(leitura: LeituraDoCulto): {
  W0: string;
  W1: string;
  semanas: Array<{ semana: string; lista: SetlistComData[] }>;
  anteriores: SetlistComData[];
} {
  const todos = todosOsSetlists(leitura);
  const { W0, W1 } = semanasAtualEProxima();
  const sems = [...new Set(todos.map((x) => x.semana))].filter((w) => w >= W0).sort();
  if (!sems.includes(W0)) sems.unshift(W0);
  if (!sems.includes(W1)) sems.splice(sems.indexOf(W0) + 1, 0, W1);
  const semanas = sems.map((semana) => ({
    semana,
    lista: todos.filter((x) => x.semana === semana).sort((a, b) => a.prioridade - b.prioridade || a.d0.localeCompare(b.d0)),
  }));
  const anteriores = todos.filter((x) => x.semana < W0 && /^sl[xq]_/.test(x.chave)).sort((a, b) => b.d0.localeCompare(a.d0));
  return { W0, W1, semanas, anteriores };
}

/* ------------------- Reserva: lógica antiga de slots -------------------- */

function todosDaFila(leitura: LeituraDoCulto): Setlist[] {
  const C = leitura.config();
  return Object.keys(C)
    .filter((k) => k.indexOf('slq_') === 0)
    .map((k) => normalizarSetlist(C[k], k, leitura))
    .filter((s): s is Setlist => !!s && !!s.inicio);
}

/** O próximo setlist programado na fila, a partir de uma âncora (data). */
export function proximaDaFila(ancora: Setlist | null, leitura: LeituraDoCulto): Setlist | null {
  const h = hoje();
  const c = todosDaFila(leitura).sort((x, y) => String(x.inicio).localeCompare(String(y.inicio)));
  if (!c.length) return null;
  const anc = ancora && ancora.fim ? ancora.fim : ancora && ancora.inicio ? ancora.inicio : h;
  return c.find((s) => s.inicio > anc) || c.find((s) => s.inicio > h) || null;
}

/** Fim do ciclo "próxima semana" = domingo da semana seguinte. */
export function limiteDaFila(leitura: LeituraDoCulto): string {
  const a = normalizarSetlist(leitura.config().setlist, 'setlist', leitura);
  let base: Date;
  if (a && a.fim && /^\d{4}-\d{2}-\d{2}$/.test(a.fim)) {
    base = new Date(+a.fim.slice(0, 4), +a.fim.slice(5, 7) - 1, +a.fim.slice(8, 10));
  } else {
    const d = new Date();
    const dow = d.getDay();
    base = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (dow === 0 ? 0 : 7 - dow));
  }
  base.setDate(base.getDate() + 7);
  return base.getFullYear() + '-' + doisDigitos(base.getMonth() + 1) + '-' + doisDigitos(base.getDate());
}

/** Reserva (sem setlists com data): escolhe por slots esta/próxima/fila. */
export function escolherSetlistBase(qual: string | undefined, leitura: LeituraDoCulto): Setlist | null {
  const C = leitura.config();
  if (qual && ehSetlistExtra(qual)) {
    const x = C[qual];
    return x && typeof x === 'object' ? normalizarSetlist(x, qual, leitura) : null;
  }
  const a = normalizarSetlist(C.setlist, 'setlist', leitura);
  const p = normalizarSetlist(C.setlist_prox, 'setlist_prox', leitura);
  const h = hoje();
  const proximaJaVale = !!(p && p.inicio && (p.inicio <= h || (a && a.fim && h > a.fim)));
  if (qual === 'prox') {
    if (!proximaJaVale && p) return p;
    return proximaDaFila(proximaJaVale ? p : a, leitura);
  }
  if (proximaJaVale) return p;
  if (a) return a;
  const pl = (leitura.playlistLegada() || {}) as PlaylistLegada;
  if (pl.publicada && pl.musicas && pl.musicas.length) {
    return {
      inicio: pl.inicio || '',
      fim: pl.fim || '',
      itens: pl.musicas.filter((id) => itemExiste(id, leitura)),
      tons: {},
      youtube: '',
      tema: pl.tema || '',
      textoBase: pl.textoBase || '',
      nome: '',
      eventos: Array.isArray(pl.eventos) && pl.eventos.length ? pl.eventos : null,
      chave: 'setlist',
    };
  }
  return null;
}

/** De qual lista (esta/próxima/extra) um item faz parte — p/ "Anterior/Próxima". */
export function listaDoItem(id: string, contexto: string | undefined, leitura: LeituraDoCulto): Setlist | null {
  id = String(id);
  const atual = escolherSetlist('', leitura);
  const proxima = escolherSetlist('prox', leitura);
  const tem = (l: Setlist | null) => !!l && l.itens.indexOf(id) >= 0;
  if (contexto && ehSetlistExtra(contexto)) {
    const x = escolherSetlist(contexto, leitura);
    if (tem(x)) return x;
  }
  if (contexto === 'prox' && tem(proxima)) return proxima;
  if (tem(atual)) return atual;
  if (tem(proxima)) return proxima;
  return null;
}
