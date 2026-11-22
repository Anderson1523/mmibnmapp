/**
 * POSIÇÕES NO VIOLÃO
 * Procura as formas tocáveis de um acorde no braço, com uma heurística de
 * conforto. Portado 1:1 do app antigo (mesma ordem de laços e cortes).
 */
import { AFIN } from './tabelas';
import type { Acorde, FormaDeViolao, NotaParaTocar } from './tipos';

export function posicoesViolao(A: Acorde): FormaDeViolao[] {
  const obrig = new Set(A.pcs);
  const ints = A.intervalos;
  if (ints.length >= 4 && ints.includes(7)) obrig.delete((A.r + 7) % 12); // a 5ª pode faltar
  if (A.tipo === '13' || A.tipo === '11' || A.tipo === 'm11') {
    obrig.delete((A.r + 14) % 12);
    obrig.delete((A.r + 17) % 12);
  }
  const grave = A.baixo != null ? A.baixo : A.r;
  const permit = new Set(A.pcs);
  if (A.baixo != null) permit.add(A.baixo);

  const achados = new Map<string, FormaDeViolao>();
  for (let s = 0; s <= 12; s++) {
    const op = [-1, 0];
    for (let f = Math.max(1, s); f <= s + 3; f++) op.push(f);
    const atual = [0, 0, 0, 0, 0, 0];
    (function rec(i: number) {
      if (i === 6) {
        const soa = atual.map((f, k) => (f < 0 ? null : AFIN[k] + f));
        const idxs = soa.map((v, k) => (v == null ? -1 : k)).filter((k) => k >= 0);
        if (idxs.length < (A.tipo === '5' ? 3 : 4)) return;
        // cordas abafadas só nas pontas, nunca no meio
        const pm = atual.findIndex((f) => f >= 0);
        const um = 5 - [...atual].reverse().findIndex((f) => f >= 0);
        if (atual.slice(pm, um + 1).some((f, j) => f < 0 && !(pm === 0 && pm + j === 1))) return;
        const pcsTocados = soa.filter((v): v is number => v != null).map((v) => v % 12);
        if (pcsTocados.some((p) => !permit.has(p))) return;
        for (const o of obrig) if (!pcsTocados.includes(o)) return;
        if (A.baixo != null && !pcsTocados.includes(A.baixo)) return;
        if (soa[pm]! % 12 !== grave) return;
        const fr = atual.filter((f) => f > 0);
        if (fr.length) {
          const mn = Math.min(...fr);
          const mx = Math.max(...fr);
          if (mx - mn > 3) return;
          const naMin = atual.filter((f) => f === mn).length;
          const dedos = naMin >= 2 ? 1 + fr.filter((f) => f > mn).length : fr.length;
          if (dedos > 4) return;
          if (s > 0 && mn !== s) return;
        } else if (s > 0) return;
        if (atual.some((f) => f === 0) && Math.max(...atual) > 5) return; // corda solta + casa alta
        const key = atual.join(',');
        if (achados.has(key)) return;
        const fr2 = atual.filter((f) => f > 0);
        const mn = fr2.length ? Math.min(...fr2) : 0;
        const mx = fr2.length ? Math.max(...fr2) : 0;
        const abertas = atual.filter((f) => f === 0).length;
        const mutAgudas = [...atual].reverse().findIndex((f) => f >= 0);
        const nota =
          mn * 2 + (mx - mn) * 2 + atual.filter((f) => f < 0).length * 2 + mutAgudas * 4 + fr2.length + (abertas && mx > 4 ? 12 : abertas && mx > 3 ? 5 : 0);
        achados.set(key, { casas: atual.slice(), nota });
        return;
      }
      for (const f of op) {
        atual[i] = f;
        rec(i + 1);
      }
    })(0);
  }

  const casaMin = (x: FormaDeViolao) => {
    const v = x.casas.filter((f) => f > 0);
    return v.length ? Math.min(...v) : 0;
  };
  const ord = [...achados.values()].sort((a, b) => a.nota - b.nota);
  const escolhidas: FormaDeViolao[] = [];
  const porPos: Record<number, number> = {};
  for (const x of ord) {
    const k = Math.min(4, Math.floor(casaMin(x) / 3));
    porPos[k] = porPos[k] || 0;
    if (porPos[k] >= 2) continue;
    porPos[k]++;
    escolhidas.push(x);
    if (escolhidas.length >= 8) break;
  }
  return escolhidas.sort((a, b) => casaMin(a) - casaMin(b) || a.nota - b.nota);
}

/** MIDI de cada corda tocada da forma (para o áudio). */
export function notasViolao(forma: FormaDeViolao): NotaParaTocar[] {
  const out: NotaParaTocar[] = [];
  let k = 0;
  forma.casas.forEach((x, c) => {
    if (x < 0) return;
    out.push({ midi: AFIN[c] + x, atraso: k * 0.05, volume: 0.5 });
    k++;
  });
  return out;
}
