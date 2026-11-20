/** Apaga um lançamento do saldo. */
import type { PortasDoFinanceiro } from '../portas';

export function apagarLancamento(portas: Pick<PortasDoFinanceiro, 'lancamentos'>, id: string): Promise<void> {
  return portas.lancamentos.apagar(id);
}
