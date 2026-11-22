import { describe, expect, it } from 'vitest';
import { lerAcorde } from './acorde';
import { ehErroDeAcorde, type Acorde } from './tipos';
import { notasViolao, posicoesViolao } from './violao';

function acorde(texto: string): Acorde {
  const r = lerAcorde(texto);
  if (!r || ehErroDeAcorde(r)) throw new Error(`esperava acorde para "${texto}"`);
  return r;
}

describe('posicoesViolao', () => {
  it('devolve no máximo 8 formas, cada uma com 6 cordas', () => {
    const formas = posicoesViolao(acorde('C'));
    expect(formas.length).toBeGreaterThan(0);
    expect(formas.length).toBeLessThanOrEqual(8);
    formas.forEach((f) => expect(f.casas).toHaveLength(6));
  });
  it('só usa notas do acorde (nada fora)', () => {
    const C = acorde('C');
    const permitidas = new Set(C.pcs);
    const AFIN = [40, 45, 50, 55, 59, 64];
    posicoesViolao(C).forEach((f) => {
      f.casas.forEach((casa, corda) => {
        if (casa >= 0) expect(permitidas.has((AFIN[corda] + casa) % 12)).toBe(true);
      });
    });
  });
  it('o baixo da forma bate com a raiz (acorde sem barra)', () => {
    const G = acorde('G');
    const AFIN = [40, 45, 50, 55, 59, 64];
    posicoesViolao(G).forEach((f) => {
      const primeira = f.casas.findIndex((c) => c >= 0);
      expect((AFIN[primeira] + f.casas[primeira]) % 12).toBe(G.r);
    });
  });
});

describe('notasViolao', () => {
  it('ignora cordas abafadas e escalona o atraso', () => {
    const notas = notasViolao({ casas: [-1, 3, 2, 0, 1, 0], nota: 0 });
    expect(notas.map((n) => n.midi)).toEqual([48, 52, 55, 60, 64]); // A3+3=48(C), D+2=52(E), G=55, B+1=60(C), E=64
    expect(notas[0].atraso).toBe(0);
    expect(notas[1].atraso).toBeCloseTo(0.05);
  });
});
