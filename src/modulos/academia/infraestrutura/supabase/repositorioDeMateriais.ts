/** Materiais (tabela "materiais") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeMateriais } from '../../aplicacao/portas';
import type { Material } from '../../dominio/tipos';

const TABELA = 'materiais';

function falharSeDeuErro(resposta: { error: { message: string } | null }): void {
  if (resposta.error) throw new Error(resposta.error.message);
}

export const repositorioDeMateriais: RepositorioDeMateriais = {
  async buscarTodos() {
    const resposta = await obterClienteSupabase().from(TABELA).select('*');
    falharSeDeuErro(resposta);
    return (resposta.data || []) as Material[];
  },

  async inserir(material) {
    const resposta = await obterClienteSupabase()
      .from(TABELA)
      .insert({ ...material, created_at: new Date().toISOString() })
      .select('id')
      .single();
    falharSeDeuErro(resposta);
    return (resposta.data as { id: string }).id;
  },

  async atualizar(id, dados) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA).update(dados).eq('id', id));
  },

  async remover(id) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA).delete().eq('id', id));
  },
};
