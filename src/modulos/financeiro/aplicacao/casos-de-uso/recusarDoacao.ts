/** RECUSAR DOAÇÃO — o ADM não encontrou o dinheiro na conta. */
import type { Doacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export function recusarDoacao(portas: Pick<PortasDoFinanceiro, 'doacoes' | 'sessao'>, doacao: Doacao): Promise<void> {
  return portas.doacoes.recusar(doacao.id, portas.sessao.usuarioAtual()?.nome || '');
}
