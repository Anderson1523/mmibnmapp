/** Busca, ao mesmo tempo, os lançamentos e as doações. */
import type { Doacao, Lancamento } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export async function carregarDadosDoFinanceiro(
  portas: Pick<PortasDoFinanceiro, 'lancamentos' | 'doacoes'>,
): Promise<{ lancamentos: Lancamento[]; doacoes: Doacao[] }> {
  const [lancamentos, doacoes] = await Promise.all([portas.lancamentos.buscarTodos(), portas.doacoes.buscarTodas()]);
  return { lancamentos, doacoes };
}
