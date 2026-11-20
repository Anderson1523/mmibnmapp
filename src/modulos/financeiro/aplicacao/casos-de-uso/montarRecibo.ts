/** Texto do recibo e o link do WhatsApp do doador. */
import { montarLinkDoWhatsapp, montarTextoDoRecibo, normalizarWhatsapp } from '../../dominio/doacao';
import type { Doacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export function montarRecibo(portas: Pick<PortasDoFinanceiro, 'sessao'>, doacao: Doacao): { texto: string; linkDoWhatsapp: string } {
  const doador = portas.sessao.listarUsuarios().find((usuario) => usuario.id === doacao.user_id);
  const texto = montarTextoDoRecibo(doacao.nome || doador?.nome || '', doacao.valor);
  const telefone = normalizarWhatsapp(doador?.wpp_num || doador?.tel);
  return { texto, linkDoWhatsapp: montarLinkDoWhatsapp(telefone, texto) };
}
