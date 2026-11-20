/**
 * RESULTADO DE UMA AÇÃO
 * Para falhas esperadas (campo vazio, sem permissão...), o caso de uso
 * devolve { ok: false, mensagem } em vez de lançar um erro.
 * Erros inesperados (sem internet, banco fora do ar) continuam sendo lançados.
 */
export type Resultado<T = void> = { ok: true; valor: T } | { ok: false; mensagem: string };

export function sucesso<T>(valor: T): Resultado<T> {
  return { ok: true, valor };
}

export function falha<T = never>(mensagem: string): Resultado<T> {
  return { ok: false, mensagem };
}
