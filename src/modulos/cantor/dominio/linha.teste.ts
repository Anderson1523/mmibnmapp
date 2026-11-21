import { describe, expect, it } from 'vitest';
import { alinharLinha, deModelo, paraModelo } from './linha';

describe('paraModelo / deModelo', () => {
  it('separa texto e acordes com a posição certa', () => {
    const modelo = paraModelo('[G]Ó gra[D7]tos');
    expect(modelo.texto).toBe('Ó gratos');
    expect(modelo.acordes).toEqual([{ pos: 0, c: 'G' }, { pos: 5, c: 'D7' }]);
  });
  it('ida e volta devolve a mesma linha', () => {
    const linha = '[G]Ó gra[D7]tos lou[G]vemos';
    expect(deModelo(paraModelo(linha))).toBe(linha);
  });
  it('linha sem acordes', () => {
    expect(paraModelo('Só a letra').acordes).toEqual([]);
    expect(deModelo({ texto: 'Só a letra', acordes: [] })).toBe('Só a letra');
  });
});

/** Resumo legível de uma linha alinhada: cada palavra como "acorde:texto". */
function resumir(linha: string, passos = 0, bemois = false): string[][] {
  return alinharLinha(linha, passos, bemois).map((palavra) =>
    palavra.map((p) => `${p.acorde ?? ''}:${p.texto}`),
  );
}

describe('alinharLinha', () => {
  it('põe cada acorde sobre a sílaba certa', () => {
    expect(resumir('[C]Ó [G]Deus')).toEqual([['C:Ó'], ['G:Deus']]);
  });
  it('aplica a transposição aos acordes alinhados', () => {
    expect(resumir('[C]Ó [G]Deus', 2, false)).toEqual([['D:Ó'], ['A:Deus']]);
  });
  it('texto sem acorde fica com acorde nulo', () => {
    expect(resumir('abc')).toEqual([[':abc']]);
  });
  it('acorde no fim da linha, sem sílaba', () => {
    const palavras = alinharLinha('fim [G]', 0, false);
    const ultimo = palavras[palavras.length - 1][0];
    expect(ultimo.acorde).toBe('G');
    expect(ultimo.texto).toBe('');
  });
  it('mantém o índice do acorde (ci) para a edição', () => {
    const palavras = alinharLinha('[C]Ó [G]Deus', 0, false);
    expect(palavras[0][0].ci).toBe(0);
    expect(palavras[1][0].ci).toBe(1);
  });
});
