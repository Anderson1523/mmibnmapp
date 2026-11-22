import { describe, expect, it } from 'vitest';
import { lerAcorde } from './acorde';
import { ehErroDeAcorde, type Acorde } from './tipos';

function acorde(texto: string, baixo?: string): Acorde {
  const r = lerAcorde(texto, baixo);
  if (!r || ehErroDeAcorde(r)) throw new Error(`esperava acorde para "${texto}"`);
  return r;
}

describe('lerAcorde', () => {
  it('acorde maior simples', () => {
    const c = acorde('C');
    expect(c).toMatchObject({ raiz: 'C', tipo: '', nome: 'C', pcs: [0, 4, 7], notas: ['C', 'E', 'G'], baixo: null });
  });
  it('menor e sétima', () => {
    expect(acorde('Am').notas).toEqual(['A', 'C', 'E']);
    expect(acorde('G7').intervalos).toEqual([0, 4, 7, 10]);
  });
  it('apelido maj7 vira 7M', () => {
    expect(acorde('Cmaj7').tipo).toBe('7M');
  });
  it('F usa bemol (convenção)', () => {
    expect(acorde('F').notas).toEqual(['F', 'A', 'C']);
    expect(acorde('Bb').raiz).toBe('Bb');
  });
  it('acorde com baixo (barra)', () => {
    const d = acorde('D/F#');
    expect(d).toMatchObject({ raiz: 'D', baixoNome: 'F#', nome: 'D/F#' });
    expect(d.baixo).toBe(6);
  });
  it('meio-diminuto reconhecido', () => {
    expect(acorde('F#m7(b5)').tipo).toBe('m7(b5)');
  });
  it('texto vazio devolve null', () => {
    expect(lerAcorde('')).toBeNull();
  });
  it('tipo desconhecido devolve erro', () => {
    const r = lerAcorde('Czzz');
    expect(r && ehErroDeAcorde(r)).toBe(true);
  });
});
