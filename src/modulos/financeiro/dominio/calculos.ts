/**
 * CÁLCULOS DO FINANCEIRO
 * Funções puras: só fazem contas com os dados recebidos.
 */
import { nomeCurtoDoMes } from '@/compartilhado/dominio/formatacao';
import type { Doacao, Lancamento, MesDoGrafico, Saldos } from './tipos';

/** O lançamento é do mês informado ("AAAA-MM")? */
export function estaNoMes(lancamento: Lancamento, mes: string): boolean {
  return String(lancamento.data || '').slice(0, 7) === mes;
}

export function filtrarLancamentosDoMes(lancamentos: Lancamento[], mes: string): Lancamento[] {
  return lancamentos.filter((lancamento) => estaNoMes(lancamento, mes));
}

/** Soma entradas e saídas do mês e de todo o histórico. */
export function calcularSaldos(lancamentos: Lancamento[], mes: string): Saldos {
  let entradasDoMes = 0;
  let saidasDoMes = 0;
  let totalDeEntradas = 0;
  let totalDeSaidas = 0;

  for (const lancamento of lancamentos) {
    const valor = Number(lancamento.valor) || 0;
    const ehEntrada = lancamento.tipo === 'entrada';
    if (ehEntrada) totalDeEntradas += valor;
    else totalDeSaidas += valor;

    if (estaNoMes(lancamento, mes)) {
      if (ehEntrada) entradasDoMes += valor;
      else saidasDoMes += valor;
    }
  }

  return {
    entradasDoMes,
    saidasDoMes,
    saldoDoMes: entradasDoMes - saidasDoMes,
    saldoTotal: totalDeEntradas - totalDeSaidas,
  };
}

/** Os últimos N meses, do atual para trás, no formato "AAAA-MM". */
export function listarUltimosMeses(quantidade: number, hoje: Date = new Date()): string[] {
  const meses: string[] = [];
  for (let i = 0; i < quantidade; i++) {
    const dia = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    meses.push(`${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}`);
  }
  return meses;
}

/** Totais de entradas e saídas dos últimos 6 meses, do mais antigo ao atual. */
export function montarGraficoDeSeisMeses(lancamentos: Lancamento[], hoje: Date = new Date()): MesDoGrafico[] {
  const meses = listarUltimosMeses(6, hoje).reverse();
  return meses.map((mes) => {
    let entradas = 0;
    let saidas = 0;
    for (const lancamento of filtrarLancamentosDoMes(lancamentos, mes)) {
      if (lancamento.tipo === 'entrada') entradas += Number(lancamento.valor) || 0;
      else saidas += Number(lancamento.valor) || 0;
    }
    return { rotulo: nomeCurtoDoMes(Number(mes.slice(5, 7)) - 1), entradas, saidas };
  });
}

export function contarDoacoesPendentes(doacoes: Doacao[]): number {
  return doacoes.filter((doacao) => doacao.status === 'pendente').length;
}

/** Lançamentos do mês, do mais novo para o mais antigo (para a planilha). */
export function ordenarPorDataDecrescente(lancamentos: Lancamento[]): Lancamento[] {
  return [...lancamentos].sort((a, b) => String(b.data).localeCompare(String(a.data)));
}
