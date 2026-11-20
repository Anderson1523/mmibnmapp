/** Envia a foto/PDF do comprovante e liga à doação. */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import type { PortasDoFinanceiro } from '../portas';

/** Fica em "financeiro/": o app guarda essa pasta no espaço privado. */
const PASTA_DOS_COMPROVANTES = 'financeiro/doacoes';

export async function anexarComprovanteDaDoacao(
  portas: Pick<PortasDoFinanceiro, 'doacoes' | 'arquivos'>,
  entrada: { idDaDoacao: Promise<string>; arquivo: File | null },
): Promise<Resultado> {
  if (!entrada.arquivo) return falha('Anexe a foto do comprovante primeiro.');
  const id = await entrada.idDaDoacao;
  const endereco = await portas.arquivos.enviar(PASTA_DOS_COMPROVANTES, entrada.arquivo);
  await portas.doacoes.anexarComprovante(id, endereco);
  return sucesso(undefined);
}
