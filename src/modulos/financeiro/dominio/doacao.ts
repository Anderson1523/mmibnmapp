/**
 * REGRAS DA DOAÇÃO (PIX, WhatsApp, recibo)
 * Funções puras: recebem dados e devolvem textos/objetos.
 */
import { formatarReais } from '@/compartilhado/dominio/formatacao';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import { dataDeHoje } from '@/compartilhado/dominio/formatacao';
import type { ConfiguracaoDaDoacao, Doacao, Lancamento } from './tipos';

export const CONFIGURACAO_VAZIA: ConfiguracaoDaDoacao = {
  pix: '',
  wpp: '',
  nome: '',
  cidade: '',
  pix_copia: '',
  qr_img: '',
};

/**
 * O texto é um código PIX "copia e cola" completo (e não só uma chave)?
 * Esses códigos começam com "000201" ou contêm "br.gov.bcb.pix".
 */
export function ehCodigoCopiaECola(texto: string | null | undefined): boolean {
  const limpo = String(texto || '').replace(/[\r\n]+/g, '').trim();
  return limpo.length > 50 && (limpo.startsWith('000201') || limpo.includes('br.gov.bcb.pix'));
}

/** "(85) 99999-0000" → "5585999990000" (o formato que o WhatsApp entende). */
export function normalizarWhatsapp(numero: string | null | undefined): string {
  let digitos = String(numero || '').replace(/\D/g, '');
  if (!digitos) return '';
  if (digitos.length <= 11) digitos = `55${digitos}`;
  return digitos;
}

/** O código que o doador vai copiar: o copia-e-cola salvo ou a chave PIX. */
export function codigoParaDoar(configuracao: ConfiguracaoDaDoacao): string {
  return String(configuracao.pix_copia || configuracao.pix || '').trim();
}

/** A doação está configurada (existe chave ou código)? */
export function doacaoEstaConfigurada(configuracao: ConfiguracaoDaDoacao): boolean {
  return !!(configuracao.pix || configuracao.pix_copia);
}

/**
 * Endereço da imagem do QR Code: a foto enviada pelo ADM ou, se não houver,
 * um QR gerado na hora a partir do código.
 */
export function enderecoDoQrCode(configuracao: ConfiguracaoDaDoacao): string {
  if (configuracao.qr_img) return configuracao.qr_img;
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(codigoParaDoar(configuracao))}`;
}

export interface CamposDaConfiguracao {
  pix: string;
  wpp: string;
  nome: string;
  cidade: string;
}

/**
 * Monta a configuração que será salva.
 * REGRA IMPORTANTE: o código PIX é guardado EXATAMENTE como foi colado —
 * nunca é reduzido nem remontado, porque ele tem um destino certo.
 * Se o nome ficar vazio, usa o nome do ADM que está salvando.
 */
export function montarConfiguracaoParaSalvar(
  campos: CamposDaConfiguracao,
  configuracaoAtual: ConfiguracaoDaDoacao,
  nomeDoAdm: string | undefined,
): ConfiguracaoDaDoacao {
  const codigoColado = campos.pix.trim();
  return {
    pix: codigoColado,
    wpp: campos.wpp,
    nome: campos.nome.trim() || nomeDoAdm || '',
    cidade: campos.cidade,
    pix_copia: ehCodigoCopiaECola(codigoColado) ? codigoColado : '',
    qr_img: configuracaoAtual.qr_img || '',
  };
}

/** Mensagem que vai pronta para o WhatsApp do ministério. */
export function montarMensagemDaDoacao(valor: number, nomeDoDoador: string, quando: Date = new Date()): string {
  return (
    `Olá! Fiz uma doação de ${formatarReais(valor)} para o Ministério de Música IBNM. ` +
    `Segue o comprovante. (Registrado no app como pendente — ${nomeDoDoador}, ${quando.toLocaleString('pt-BR')})`
  );
}

/** Texto do recibo que o ADM envia ao doador depois de confirmar. */
export function montarTextoDoRecibo(nomeDoDoador: string, valor: number, quando: Date = new Date()): string {
  return (
    `🧾 *Recibo de doação — Ministério de Música IBNM*\n\n` +
    `Recebemos de *${nomeDoDoador || 'irmão(ã)'}* a doação de *${formatarReais(valor)}* em ${quando.toLocaleDateString('pt-BR')}.\n\n` +
    `Muito obrigado! Deus abençoe a sua vida. 🙏`
  );
}

/** Endereço que abre a conversa do WhatsApp já com o texto escrito. */
export function montarLinkDoWhatsapp(numero: string, texto: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/** A ENTRADA que aparece no saldo quando o ADM confirma uma doação. */
export function montarEntradaDaDoacao(
  doacao: Doacao,
  quemConfirmou: UsuarioDoApp,
  hoje: Date = new Date(),
): Omit<Lancamento, 'id' | 'created_at'> {
  return {
    tipo: 'entrada',
    descricao: `Doação — ${doacao.nome || 'membro'}`,
    valor: doacao.valor,
    data: dataDeHoje(hoje),
    anexo_url: doacao.comprovante_url || '',
    criado_por: quemConfirmou.id,
    criado_por_nome: quemConfirmou.nome,
  };
}
