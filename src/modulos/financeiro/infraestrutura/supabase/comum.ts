/** Nomes de tabelas e espaços de arquivos do Financeiro no Supabase. */
export const TABELA_LANCAMENTOS = 'financeiro';
export const TABELA_DOACOES = 'doacoes';
export const ESPACO_DE_ANEXOS = 'anexos';
export const ESPACO_PRIVADO = 'comprovantes';

/** O Supabase devolve { error }; aqui transformamos isso em exceção. */
export function falharSeDeuErro(resposta: { error: { message: string } | null }): void {
  if (resposta.error) throw new Error(resposta.error.message);
}
