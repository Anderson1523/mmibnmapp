import { describe, expect, it } from 'vitest';
import { disponibilidadeDoItem, infoDoItem, itemExiste, numeroDoItem, prefixoDoItem } from './itens';
import type { LeituraDoCulto } from './tipos';

const leitura: LeituraDoCulto = {
  config: () => ({}),
  playlistLegada: () => null,
  hinoCantor: (n) => (n === 1 ? { n, titulo: 'Firmeza', tom: 'G', ritmo: 'Valsa' } : null),
  hinoHarpa: (n) => (n === 5 ? { n, titulo: 'Saudosa Lembrança', tom: 'D' } : null),
  hinoHcc: (n) => ({ n, titulo: 'HCC ' + n, tom: 'C', texto: n === 9 ? '[1]\nletra' : '' }),
  musica: (id) => (id === 'm1' ? { id, titulo: 'Grande É', artista: 'Fulano', cifra: 'x', youtube: 'u' } : null),
};

describe('infoDoItem', () => {
  it('monta o item do Cantor com ritmo', () => {
    const f = infoDoItem('cc:1', leitura);
    expect(f).toMatchObject({ hino: true, ic: '📖', t: '1 · Firmeza', s: 'Cantor Cristão · Valsa', tom: 'G' });
  });
  it('monta o item da Harpa', () => {
    expect(infoDoItem('hr:5', leitura)).toMatchObject({ ic: '🎼', t: '5 · Saudosa Lembrança', s: 'Harpa Cristã' });
  });
  it('monta o item do HCC', () => {
    expect(infoDoItem('hcc:9', leitura)).toMatchObject({ ic: '📕', t: '9 · HCC 9', s: 'HCC' });
  });
  it('monta a música, e marca removida quando não existe', () => {
    expect(infoDoItem('m1', leitura)).toMatchObject({ hino: false, ic: '🎵', t: 'Grande É', s: 'Fulano' });
    expect(infoDoItem('sumiu', leitura).t).toBe('(música removida)');
  });
});

describe('prefixoDoItem e numeroDoItem', () => {
  it('extrai o prefixo e o número dos hinos', () => {
    expect(prefixoDoItem('cc:214')).toBe('cc');
    expect(prefixoDoItem('hr:5')).toBe('hr');
    expect(prefixoDoItem('hcc:9')).toBe('hcc');
    expect(numeroDoItem('cc:214')).toBe(214);
    expect(numeroDoItem('hr:5')).toBe(5);
    expect(numeroDoItem('hcc:9')).toBe(9);
  });
  it('trata música do cadastro como não-hino', () => {
    expect(prefixoDoItem('m1')).toBe('');
    expect(Number.isNaN(numeroDoItem('m1'))).toBe(true);
  });
});

describe('itemExiste', () => {
  it('confere hinos e músicas', () => {
    expect(itemExiste('cc:1', leitura)).toBe(true);
    expect(itemExiste('cc:999', leitura)).toBe(false);
    expect(itemExiste('hcc:123', leitura)).toBe(true); // HCC resolve qualquer número
    expect(itemExiste('m1', leitura)).toBe(true);
    expect(itemExiste('sumiu', leitura)).toBe(false);
  });
});

describe('disponibilidadeDoItem', () => {
  it('rótulos fixos para Cantor e Harpa', () => {
    expect(disponibilidadeDoItem('cc:1', leitura)).toEqual(['letra', 'cifra']);
    expect(disponibilidadeDoItem('hr:5', leitura)).toEqual(['cifra', 'partitura']);
  });
  it('HCC só tem rótulo quando há texto', () => {
    expect(disponibilidadeDoItem('hcc:9', leitura)).toEqual(['cifra', 'letra']);
    expect(disponibilidadeDoItem('hcc:1', leitura)).toEqual([]);
  });
  it('música lista cifra/letra/áudio/youtube conforme tiver', () => {
    expect(disponibilidadeDoItem('m1', leitura)).toEqual(['cifra', 'youtube']);
    expect(disponibilidadeDoItem('sumiu', leitura)).toEqual([]);
  });
});
