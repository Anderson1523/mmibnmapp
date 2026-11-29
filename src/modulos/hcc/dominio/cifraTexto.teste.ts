import { describe, expect, it } from 'vitest';
import {
  acordesDoTexto,
  analisarCifra,
  ehAcorde,
  ehLinhaCifra,
  ehLinhaDeAcordes,
  transporAcorde,
  transporTextoDoHino,
} from './cifraTexto';

describe('ehAcorde', () => {
  it('reconhece acordes comuns e rejeita palavras da letra', () => {
    expect(ehAcorde('G')).toBe(true);
    expect(ehAcorde('D7')).toBe(true);
    expect(ehAcorde('Am')).toBe(true);
    expect(ehAcorde('C/E')).toBe(true);
    expect(ehAcorde('F#m7')).toBe(true);
    expect(ehAcorde('Deus')).toBe(false);
    expect(ehAcorde('amor')).toBe(false);
  });
});

describe('ehLinhaCifra / ehLinhaDeAcordes', () => {
  it('distingue linha de acordes de linha de letra', () => {
    expect(ehLinhaCifra('G     D     Em    C')).toBe(true);
    expect(ehLinhaCifra('Deus proverá para mim')).toBe(false);
    expect(ehLinhaDeAcordes('Intro: G D Em C')).toBe(true);
    expect(ehLinhaDeAcordes('[Coro]')).toBe(false); // rótulo sozinho não é linha de acordes
  });
});

describe('transporAcorde', () => {
  it('sobe raiz e baixo juntos', () => {
    expect(transporAcorde('G', 2, false)).toBe('A');
    expect(transporAcorde('C/E', 2, false)).toBe('D/F#');
    expect(transporAcorde('Am7', 3, false)).toBe('Cm7');
  });
});

describe('transporTextoDoHino', () => {
  it('transpõe só os acordes, preservando a letra', () => {
    const txt = 'G       C\nDeus é bom';
    const r = transporTextoDoHino(txt, 2);
    const linhas = r.split('\n');
    expect(linhas[0]).toContain('A');
    expect(linhas[0]).toContain('D');
    expect(linhas[1]).toBe('Deus é bom'); // letra intacta
  });

  it('st = 0 não altera o texto', () => {
    const txt = 'C  G\nSanto';
    expect(transporTextoDoHino(txt, 0)).toBe(txt);
  });
});

describe('analisarCifra', () => {
  it('classifica seção, acordes e letra', () => {
    const linhas = analisarCifra('[Coro]\nG     C\nDeus é bom');
    expect(linhas[0]).toEqual({ tipo: 'secao', valor: '[Coro]' });
    expect(linhas[1].tipo).toBe('acordes');
    expect(linhas[2]).toEqual({ tipo: 'letra', valor: 'Deus é bom' });
  });

  it('modo letra esconde as linhas de acordes', () => {
    const linhas = analisarCifra('G     C\nDeus é bom', false);
    expect(linhas.every((l) => l.tipo !== 'acordes')).toBe(true);
    expect(linhas.some((l) => l.tipo === 'letra' && l.valor === 'Deus é bom')).toBe(true);
  });
});

describe('acordesDoTexto', () => {
  it('coleta os acordes das linhas de acordes', () => {
    const cs = acordesDoTexto('G   D   Em  C\nDeus proverá');
    expect(cs).toEqual(['G', 'D', 'Em', 'C']);
  });
});
