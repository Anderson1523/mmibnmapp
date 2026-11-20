/** Registros editáveis (tabela "musicas_cantadas") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeRegistros } from '../aplicacao/portas';
import type { RegistroEditavel } from '../dominio/tipos';

const TABELA = 'musicas_cantadas';

function falharSeDeuErro(resposta: { error: { message: string } | null }): void {
  if (resposta.error) throw new Error(resposta.error.message);
}

export const repositorioDeRegistros: RepositorioDeRegistros = {
  async buscarTodos() {
    const resposta = await obterClienteSupabase().from(TABELA).select('*').order('ordem', { ascending: true }).limit(10000);
    falharSeDeuErro(resposta);
    return (resposta.data || []) as RegistroEditavel[];
  },

  async atualizar(id, dados) {
    // A coluna "cantor" pode não existir em bancos antigos; se der erro nela, salva sem ela.
    const primeira = await obterClienteSupabase().from(TABELA).update(dados).eq('id', id);
    if (primeira.error && /cantor/i.test(primeira.error.message || '')) {
      const { cantor: _ignorado, ...semCantor } = dados;
      void _ignorado;
      falharSeDeuErro(await obterClienteSupabase().from(TABELA).update(semCantor).eq('id', id));
      return;
    }
    falharSeDeuErro(primeira);
  },

  async excluir(id) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA).delete().eq('id', id));
  },
};
