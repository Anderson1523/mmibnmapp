import { describe, expect, it } from 'vitest';
import type { Lancamento } from './tipos';
import { calcularSaldos, listarUltimosMeses, montarGraficoDeSeisMeses } from './calculos';
import { gerarPlanilhaCsv } from './planilha';

function lancamento(tipo: 'entrada' | 'saida', valor: number, data: string, descricao = 'x'): Lancamento {
  return { id: `${tipo}-${data}-${valor}`, tipo, valor, data, descricao };
}

const LANCAMENTOS = [
  lancamento('entrada', 100, '2026-11-05'),
  lancamento('saida', 30, '2026-11-10'),
  lancamento('entrada', 50, '2026-10-01'),
  lancamento('saida', 20, '2026-10-02'),
];

describe('saldos', () => {
  it('soma entradas e saídas do mês e o total acumulado', () => {
    expect(calcularSaldos(LANCAMENTOS, '2026-11')).toEqual({
      entradasDoMes: 100,
      saidasDoMes: 30,
      saldoDoMes: 70,
      saldoTotal: 100,
    });
  });
});

describe('meses', () => {
  it('lista os últimos meses, do atual para trás, virando o ano', () => {
    expect(listarUltimosMeses(3, new Date(2026, 0, 15))).toEqual(['2026-01', '2025-12', '2025-11']);
  });

  it('o gráfico termina no mês atual', () => {
    const grafico = montarGraficoDeSeisMeses(LANCAMENTOS, new Date(2026, 10, 20));
    expect(grafico).toHaveLength(6);
    expect(grafico[5]).toEqual({ rotulo: 'nov', entradas: 100, saidas: 30 });
    expect(grafico[4]).toEqual({ rotulo: 'out', entradas: 50, saidas: 20 });
  });
});

describe('planilha CSV', () => {
  it('usa ponto e vírgula, vírgula decimal e escapa aspas', () => {
    const csv = gerarPlanilhaCsv([lancamento('saida', 12.5, '2026-11-10', 'Cabo "P10"')]);
    expect(csv.startsWith('﻿Data;Tipo;')).toBe(true);
    expect(csv).toContain('2026-11-10;Saida;"Cabo ""P10""";12,50;;""');
  });
});
