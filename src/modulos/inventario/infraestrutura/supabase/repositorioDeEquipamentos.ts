/** Equipamentos (tabela "inventario") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeEquipamentos } from '../../aplicacao/portas';
import type { Equipamento } from '../../dominio/tipos';
import { falharSeDeuErro, TABELA_INVENTARIO } from './comum';

export const repositorioDeEquipamentos: RepositorioDeEquipamentos = {
  async buscarTodos() {
    const resposta = await obterClienteSupabase().from(TABELA_INVENTARIO).select('*').order('nome', { ascending: true });
    falharSeDeuErro(resposta);
    return (resposta.data || []) as Equipamento[];
  },

  async criar(dados, autor) {
    falharSeDeuErro(
      await obterClienteSupabase()
        .from(TABELA_INVENTARIO)
        .insert({ ...dados, criado_por_nome: autor.nome }),
    );
  },

  async atualizar(id, dados) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA_INVENTARIO).update(dados).eq('id', id));
  },

  async apagar(id) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA_INVENTARIO).delete().eq('id', id));
  },
};
