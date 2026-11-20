/** Resumo do mês calculado pelo banco (usado por quem só vê as saídas). */
import type { ResumoDoMes } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export function buscarResumoDoMes(portas: Pick<PortasDoFinanceiro, 'lancamentos'>, mes: string): Promise<ResumoDoMes | null> {
  return portas.lancamentos.buscarResumoDoMes(mes);
}
