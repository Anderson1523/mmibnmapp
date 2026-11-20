/** Nomes de tabelas do Inventário no Supabase. */
export const TABELA_INVENTARIO = 'inventario';
export const TABELA_LOG = 'inventario_log';

/** O Supabase devolve { error }; aqui transformamos isso em exceção. */
export function falharSeDeuErro(resposta: { error: { message: string } | null }): void {
  if (resposta.error) throw new Error(resposta.error.message);
}
