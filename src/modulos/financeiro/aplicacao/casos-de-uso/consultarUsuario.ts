/** Perguntas sobre quem está usando o app. */
import type { PortasDoFinanceiro } from '../portas';

export const SETOR_FINANCEIRO = 'financeiro';

/** Pode lançar saídas, confirmar doações e configurar o PIX? */
export function podeCuidarDoFinanceiro(portas: Pick<PortasDoFinanceiro, 'sessao'>): boolean {
  return portas.sessao.podeCuidarDoSetor(SETOR_FINANCEIRO);
}

export function nomeDoUsuarioAtual(portas: Pick<PortasDoFinanceiro, 'sessao'>): string | undefined {
  return portas.sessao.usuarioAtual()?.nome;
}
