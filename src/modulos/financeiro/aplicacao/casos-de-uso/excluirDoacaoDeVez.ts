/** O ADM apaga de vez: a doação, o comprovante e a entrada criada por ela. */
import type { Doacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export function excluirDoacaoDeVez(portas: Pick<PortasDoFinanceiro, 'doacoes'>, doacao: Doacao): Promise<void> {
  return portas.doacoes.excluirDeVez(doacao);
}
