import { describe, expect, it } from 'vitest';
import { lerAcorde } from './acorde';
import { notasPiano, variacoesPiano } from './piano';
import { ehErroDeAcorde, type Acorde } from './tipos';

function acorde(texto: string): Acorde {
  const r = lerAcorde(texto);
  if (!r || ehErroDeAcorde(r)) throw new Error(`esperava acorde para "${texto}"`);
  return r;
}

describe('variacoesPiano', () => {
  it('começa na posição fundamental e gera inversões', () => {
    const vs = variacoesPiano(acorde('C'));
    expect(vs[0]).toMatchObject({ nome: 'Posição fundamental', notas: [0, 4, 7] });
    expect(vs.map((v) => v.nome)).toContain('1ª inversão');
  });
  it('com baixo, a primeira variação traz o baixo', () => {
    const vs = variacoesPiano(acorde('C/E'));
    expect(vs[0].baixo).toBeDefined();
    expect(vs[0].nome).toContain('baixo');
  });
});

describe('notasPiano', () => {
  it('posição fundamental: notas a partir do dó central', () => {
    const vs = variacoesPiano(acorde('C'));
    expect(notasPiano(vs[0]).map((n) => n.midi)).toEqual([60, 64, 67]);
  });
  it('com baixo: inclui a nota grave antes', () => {
    const notas = notasPiano({ nome: 'x', notas: [0, 4, 7], baixo: -8 });
    expect(notas[0].midi).toBe(60 + -8 - 12);
    expect(notas[0].atraso).toBe(0);
    expect(notas[1].atraso).toBeCloseTo(0.07);
  });
});
