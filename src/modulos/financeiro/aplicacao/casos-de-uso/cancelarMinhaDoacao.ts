/** O próprio doador cancela uma doação pendente. */
import type { PortasDoFinanceiro } from '../portas';

export function cancelarMinhaDoacao(portas: Pick<PortasDoFinanceiro, 'doacoes'>, idDaDoacao: string): Promise<void> {
  return portas.doacoes.apagar(idDaDoacao);
}
