/** Endereço do comprovante pronto para abrir (link temporário se for privado). */
import type { PortasDoFinanceiro } from '../portas';

export function abrirComprovante(portas: Pick<PortasDoFinanceiro, 'arquivos'>, endereco: string): Promise<string> {
  return portas.arquivos.enderecoParaAbrir(endereco);
}
