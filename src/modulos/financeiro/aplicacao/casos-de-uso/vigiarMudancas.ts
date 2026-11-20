/** Começa a vigiar o banco; devolve a função que para de vigiar. */
import type { PortasDoFinanceiro } from '../portas';

export function vigiarMudancas(portas: Pick<PortasDoFinanceiro, 'vigiar'>, aoMudar: () => void): () => void {
  return portas.vigiar(aoMudar);
}
