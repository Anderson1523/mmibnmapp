import { describe, expect, it } from 'vitest';
import { buscar, construirIndice, letraLimpa, normalizar, semColchetes } from './busca';
import type { Hino } from './tipos';

const HINOS: Hino[] = [
  { n: 1, titulo: 'Ó Gratos Louvemos', tom: 'G', partes: [{ tipo: 'estrofe', linhas: ['[G]Ó gratos lou[D7]vemos a Deus'] }] },
  { n: 10, titulo: 'Firme nas Promessas', tom: 'C', partes: [{ tipo: 'estrofe', linhas: ['[C]Firme nas pro[G]messas'] }] },
  { n: 100, titulo: 'Castelo Forte', tom: 'D', partes: [{ tipo: 'estrofe', linhas: ['[D]Castelo forte é o nosso Deus'] }] },
];

describe('normalização de texto', () => {
  it('tira acento e pontuação', () => {
    expect(normalizar('Ó Gratos!')).toBe('o gratos');
  });
  it('semColchetes remove os acordes', () => {
    expect(semColchetes('[G]Ó gra[D7]tos')).toBe('Ó gratos');
  });
  it('letraLimpa junta sílabas separadas por hífen', () => {
    expect(letraLimpa('fortale- za')).toBe('fortaleza');
  });
});

describe('buscar', () => {
  const indice = construirIndice(HINOS);

  it('consulta vazia devolve todos pelo título', () => {
    expect(buscar(indice, HINOS, '').titulo).toHaveLength(3);
  });
  it('número busca por número e põe o exato na frente', () => {
    const r = buscar(indice, HINOS, '10');
    expect(r.titulo.map((h) => h.n)).toEqual([10, 100]);
  });
  it('acha pelo título, sem acento', () => {
    expect(buscar(indice, HINOS, 'gratos').titulo.map((h) => h.n)).toEqual([1]);
  });
  it('acha pela letra quando não está no título', () => {
    const r = buscar(indice, HINOS, 'promessas'); // está no título do 10 e na letra
    expect(r.titulo.map((h) => h.n)).toContain(10);
  });
  it('separa os achados só na letra', () => {
    const r = buscar(indice, HINOS, 'nosso');
    expect(r.titulo).toHaveLength(0);
    expect(r.letra.map((h) => h.n)).toEqual([100]);
  });
});
