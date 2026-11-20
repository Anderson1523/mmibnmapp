/** LER, SALVAR e TROCAR A FOTO DO QR da configuração da doação. */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { CONFIGURACAO_VAZIA, montarConfiguracaoParaSalvar, type CamposDaConfiguracao } from '../../dominio/doacao';
import type { ConfiguracaoDaDoacao } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

/** A foto do QR fica em "pix_qr/" (pública). "financeiro/" iria para o espaço privado. */
const PASTA_DA_FOTO_DO_QR = 'pix_qr';

export function lerConfiguracaoDaDoacao(portas: Pick<PortasDoFinanceiro, 'configuracao'>): ConfiguracaoDaDoacao {
  return { ...CONFIGURACAO_VAZIA, ...portas.configuracao.ler() };
}

export async function salvarConfiguracaoDaDoacao(
  portas: Pick<PortasDoFinanceiro, 'configuracao' | 'sessao'>,
  entrada: { campos: CamposDaConfiguracao; atual: ConfiguracaoDaDoacao },
): Promise<ConfiguracaoDaDoacao> {
  const nova = montarConfiguracaoParaSalvar(entrada.campos, entrada.atual, portas.sessao.usuarioAtual()?.nome);
  await portas.configuracao.salvar(nova);
  return nova;
}

export async function trocarFotoDoQr(
  portas: Pick<PortasDoFinanceiro, 'configuracao' | 'arquivos'>,
  entrada: { arquivo: File | null; atual: ConfiguracaoDaDoacao },
): Promise<Resultado<ConfiguracaoDaDoacao>> {
  if (!entrada.arquivo) return falha('Escolha a foto do QR Code primeiro.');
  const endereco = await portas.arquivos.enviar(PASTA_DA_FOTO_DO_QR, entrada.arquivo);
  const nova = { ...entrada.atual, qr_img: endereco };
  await portas.configuracao.salvar(nova);
  return sucesso(nova);
}
