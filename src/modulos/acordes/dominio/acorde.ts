/**
 * LER UM ACORDE a partir do texto digitado (ex.: "G", "D7", "Am7", "C/E").
 * Portado 1:1 do app antigo. Devolve o acorde entendido, { erro } quando o
 * tipo/nota/baixo é inválido, ou null quando o texto está vazio.
 */
import { ALIAS, NOTAS_B, NOTAS_S, PC, TIPOS } from './tabelas';
import type { Acorde, ErroDeAcorde } from './tipos';

export function lerAcorde(texto: string, baixo?: string): Acorde | ErroDeAcorde | null {
  let t = String(texto || '').trim().replace(/\s+/g, '');
  if (!t) return null;
  let b = String(baixo || '').trim();

  const comBarra = t.match(/^(.*?)\/([A-Ga-g][#b]?)$/);
  if (comBarra) {
    t = comBarra[1];
    if (!b) b = comBarra[2];
  }
  const m = t.match(/^([A-Ga-g])([#b]?)(.*)$/);
  if (!m) return null;

  const raiz = m[1].toUpperCase() + m[2];
  const suf = m[3];
  let tipo = ALIAS[suf];
  if (tipo === undefined) tipo = ALIAS[suf.replace(/[()]/g, '')];
  if (tipo === undefined) tipo = ALIAS[suf.toLowerCase()];
  if (tipo === undefined) return { erro: `Não reconheci o tipo "${suf}". Escolha um tipo na lista.` };

  if (b) {
    b = b[0].toUpperCase() + b.slice(1);
    if (PC[b] === undefined) return { erro: `Baixo inválido: ${b}` };
  }

  const T = TIPOS.find((x) => x[0] === tipo)!;
  const r = PC[raiz];
  if (r === undefined) return { erro: `Nota inválida: ${raiz}` };

  const bemol = /b/.test(m[2]) || (['F'].includes(raiz) && /m/.test(tipo) === false);
  const nomes = bemol ? NOTAS_B : NOTAS_S;
  const pcs = [...new Set(T[2].map((i) => (r + i) % 12))];

  return {
    raiz,
    tipo,
    nome: raiz + tipo + (b ? `/${b}` : ''),
    desc: T[1],
    intervalos: T[2],
    r,
    pcs,
    baixo: b ? PC[b] : null,
    baixoNome: b || '',
    nomes,
    notas: T[2].map((i) => nomes[(r + i) % 12]),
  };
}
