/** Lançamentos (tabela "financeiro") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeLancamentos } from '../../aplicacao/portas';
import type { Lancamento } from '../../dominio/tipos';
import { falharSeDeuErro, TABELA_LANCAMENTOS } from './comum';

export const repositorioDeLancamentos: RepositorioDeLancamentos = {
  async buscarTodos() {
    const resposta = await obterClienteSupabase()
      .from(TABELA_LANCAMENTOS)
      .select('*')
      .order('data', { ascending: false })
      .order('created_at', { ascending: false });
    falharSeDeuErro(resposta);
    return (resposta.data || []) as Lancamento[];
  },

  async buscarResumoDoMes(mes) {
    const resposta = await obterClienteSupabase().rpc('fin_resumo', { p_mes: mes });
    if (resposta.error || !resposta.data) return null;
    const resumo = resposta.data as { ent?: number; sai?: number; total?: number };
    return { entradas: Number(resumo.ent) || 0, saidas: Number(resumo.sai) || 0, total: Number(resumo.total) || 0 };
  },

  async criar(dados, autor) {
    falharSeDeuErro(
      await obterClienteSupabase()
        .from(TABELA_LANCAMENTOS)
        .insert({ ...dados, criado_por: autor.id, criado_por_nome: autor.nome }),
    );
  },

  async atualizar(id, dados) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA_LANCAMENTOS).update(dados).eq('id', id));
  },

  async apagar(id) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA_LANCAMENTOS).delete().eq('id', id));
  },
};
