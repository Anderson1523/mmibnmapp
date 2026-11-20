/** Doações (tabela "doacoes") no Supabase. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { RepositorioDeDoacoes } from '../../aplicacao/portas';
import type { Doacao } from '../../dominio/tipos';
import { caminhoNoEspacoPublico } from './caminhosNoSupabase';
import { ESPACO_DE_ANEXOS, falharSeDeuErro, TABELA_DOACOES, TABELA_LANCAMENTOS } from './comum';

export const repositorioDeDoacoes: RepositorioDeDoacoes = {
  async buscarTodas() {
    const resposta = await obterClienteSupabase().from(TABELA_DOACOES).select('*').order('criado_em', { ascending: false });
    falharSeDeuErro(resposta);
    return (resposta.data || []) as Doacao[];
  },

  async registrar(doacao, doador) {
    const resposta = await obterClienteSupabase()
      .from(TABELA_DOACOES)
      .insert({ user_id: doador.id, nome: doador.nome, valor: doacao.valor, pix_code: doacao.codigoPix })
      .select('id')
      .single();
    falharSeDeuErro(resposta);
    return (resposta.data as { id: string }).id;
  },

  async anexarComprovante(idDaDoacao, enderecoDoComprovante) {
    falharSeDeuErro(
      await obterClienteSupabase().from(TABELA_DOACOES).update({ comprovante_url: enderecoDoComprovante }).eq('id', idDaDoacao),
    );
  },

  async confirmar(doacao, entrada, quemConfirmou) {
    const cliente = obterClienteSupabase();
    // 1) cria a ENTRADA no saldo
    const criada = await cliente.from(TABELA_LANCAMENTOS).insert(entrada).select('id').single();
    falharSeDeuErro(criada);
    // 2) marca a doação como confirmada, ligada a essa entrada
    falharSeDeuErro(
      await cliente
        .from(TABELA_DOACOES)
        .update({
          status: 'confirmada',
          confirmado_por_nome: quemConfirmou.nome,
          confirmado_em: new Date().toISOString(),
          lancamento_id: (criada.data as { id: string }).id,
        })
        .eq('id', doacao.id),
    );
  },

  async recusar(idDaDoacao, nomeDeQuemRecusou) {
    falharSeDeuErro(
      await obterClienteSupabase()
        .from(TABELA_DOACOES)
        .update({ status: 'rejeitada', confirmado_por_nome: nomeDeQuemRecusou })
        .eq('id', idDaDoacao),
    );
  },

  async apagar(idDaDoacao) {
    falharSeDeuErro(await obterClienteSupabase().from(TABELA_DOACOES).delete().eq('id', idDaDoacao));
  },

  async excluirDeVez(doacao) {
    const cliente = obterClienteSupabase();
    const caminhoDoArquivo = caminhoNoEspacoPublico(doacao.comprovante_url);
    if (caminhoDoArquivo) cliente.storage.from(ESPACO_DE_ANEXOS).remove([caminhoDoArquivo]).catch(() => {});
    if (doacao.lancamento_id) await cliente.from(TABELA_LANCAMENTOS).delete().eq('id', doacao.lancamento_id);
    falharSeDeuErro(await cliente.from(TABELA_DOACOES).delete().eq('id', doacao.id));
  },
};
