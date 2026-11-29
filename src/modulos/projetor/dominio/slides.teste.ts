import { describe, expect, it } from 'vitest';
import {
  ehLinhaDeAcordes,
  gerarSlidesDeHarpa,
  gerarSlidesDeHino,
  gerarSlidesDeMusica,
  limparLinhaDoHino,
  type ParteDoHino,
} from './slides';

describe('ehLinhaDeAcordes', () => {
  it('reconhece uma linha só de acordes', () => {
    expect(ehLinhaDeAcordes('G   D7   Am')).toBe(true);
    expect(ehLinhaDeAcordes('C/E  F#m7(b5)')).toBe(true);
    expect(ehLinhaDeAcordes('| / . -')).toBe(true);
  });
  it('não confunde com a letra', () => {
    expect(ehLinhaDeAcordes('Santo é o Senhor')).toBe(false);
    expect(ehLinhaDeAcordes('')).toBe(false);
  });
});

describe('limparLinhaDoHino', () => {
  it('tira acordes e junta sílabas, preservando clíticos', () => {
    expect(limparLinhaDoHino('[G]Ó gra-tos ao Se-nhor')).toBe('Ó gratos ao Senhor');
    expect(limparLinhaDoHino('vem dá-nos a paz')).toBe('vem dá-nos a paz');
  });
});

describe('gerarSlidesDeHino', () => {
  const linhas = (p: ParteDoHino[]) => (pi: number, li: number) => p[pi].linhas[li];

  it('põe capa e repete o coro depois de cada estrofe', () => {
    const partes: ParteDoHino[] = [
      { tipo: 'estrofe', linhas: ['Estrofe um'] },
      { tipo: 'estrofe', linhas: ['Estrofe dois'] },
      { tipo: 'coro', linhas: ['O coro'] },
    ];
    const s = gerarSlidesDeHino(5, 'Teste', partes, linhas(partes));
    expect(s.map((x) => x.rot ?? (x.capa ? 'CAPA' : ''))).toEqual(['CAPA', '1', 'Coro', '2', 'Coro']);
    expect(s[0].txt).toBe('5\nTeste');
  });

  it('não duplica o coro quando a próxima parte já é o coro', () => {
    const partes: ParteDoHino[] = [
      { tipo: 'estrofe', linhas: ['Estrofe um'] },
      { tipo: 'coro', linhas: ['O coro'] },
    ];
    const s = gerarSlidesDeHino(1, 'X', partes, linhas(partes));
    expect(s.map((x) => x.rot ?? (x.capa ? 'CAPA' : ''))).toEqual(['CAPA', '1', 'Coro']);
  });
});

describe('gerarSlidesDeHarpa', () => {
  it('quebra as linhas em grupos de 6', () => {
    const partes: ParteDoHino[] = [{ tipo: 'estrofe', linhas: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7'] }];
    const s = gerarSlidesDeHarpa(10, 'Hino', partes);
    expect(s[0]).toEqual({ capa: true, txt: 'Hino 10\nHino' });
    expect(s[1].txt).toBe('l1\nl2\nl3\nl4\nl5\nl6');
    expect(s[2].txt).toBe('l7');
  });
});

describe('gerarSlidesDeMusica', () => {
  it('usa [rótulos] como estrofes e capa com artista', () => {
    const letra = '[Verso 1]\nlinha a\nlinha b\n\n[Refrão]\nrefrão c';
    const s = gerarSlidesDeMusica('Canção', 'Autor', letra);
    expect(s[0]).toEqual({ capa: true, txt: 'Canção\nAutor' });
    expect(s[1]).toEqual({ rot: 'Verso 1', txt: 'linha a\nlinha b' });
    expect(s[2]).toEqual({ rot: 'Refrão', txt: 'refrão c' });
  });
});
