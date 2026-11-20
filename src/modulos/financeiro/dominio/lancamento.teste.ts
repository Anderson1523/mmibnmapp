import { describe, expect, it } from 'vitest';
import { pastaDoComprovante, pastaNoDrive, validarLancamento } from './lancamento';

describe('lançamento', () => {
  it('valida na ordem: descrição, valor, data', () => {
    expect(validarLancamento(' ', 0, '')).toBe('Descreva o lançamento.');
    expect(validarLancamento('Cabo', 0, '')).toBe('Informe um valor maior que zero.');
    expect(validarLancamento('Cabo', 10, '')).toBe('Informe a data.');
    expect(validarLancamento('Cabo', 10, '2026-11-20')).toBe('');
  });

  it('separa as pastas de entradas e saídas', () => {
    expect(pastaDoComprovante('saida')).toBe('financeiro/saidas');
    expect(pastaNoDrive('entrada')).toBe('Setor Financeiro/Entradas');
  });
});
