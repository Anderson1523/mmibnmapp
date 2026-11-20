/** Histórico de alterações (tabela "inventario_log") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDoLog } from '../../aplicacao/portas';
import type { MovimentacaoDoLog } from '../../dominio/tipos';
import { TABELA_LOG } from './comum';

export const repositorioDoLog: RepositorioDoLog = {
  async buscarUltimas(limite) {
    const resposta = await obterClienteSupabase().from(TABELA_LOG).select('*').order('quando', { ascending: false }).limit(limite);
    // O log é um extra: se falhar, devolve vazio em vez de derrubar a tela.
    if (resposta.error) return [];
    return (resposta.data || []) as MovimentacaoDoLog[];
  },
};
