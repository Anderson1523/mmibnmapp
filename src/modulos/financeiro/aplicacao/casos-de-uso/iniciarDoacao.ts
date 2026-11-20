/**
 * INICIAR DOAÇÃO — quando o doador toca em "Já paguei".
 * A doação é registrada como PENDENTE na hora (sem esperar), para não
 * se perder mesmo que a pessoa feche a janela sem anexar o comprovante.
 */
import { codigoParaDoar, montarMensagemDaDoacao, normalizarWhatsapp } from '../../dominio/doacao';
import type { ConfiguracaoDaDoacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export interface DoacaoIniciada {
  /** Id da doação; a promessa termina quando o banco responder. */
  idDaDoacao: Promise<string>;
  /** WhatsApp do ministério e a mensagem pronta (se o ADM cadastrou). */
  whatsapp?: { numero: string; mensagem: string };
}

export function iniciarDoacao(
  portas: Pick<PortasDoFinanceiro, 'doacoes' | 'sessao'>,
  entrada: { valor: number; configuracao: ConfiguracaoDaDoacao },
): DoacaoIniciada | null {
  const doador = portas.sessao.usuarioAtual();
  if (!doador) return null;
  const idDaDoacao = portas.doacoes.registrar({ valor: entrada.valor, codigoPix: codigoParaDoar(entrada.configuracao) }, doador);
  idDaDoacao.catch(() => {}); // o erro aparece quando a pessoa tentar anexar
  const numero = normalizarWhatsapp(entrada.configuracao.wpp);
  return {
    idDaDoacao,
    whatsapp: numero ? { numero, mensagem: montarMensagemDaDoacao(entrada.valor, doador.nome) } : undefined,
  };
}
