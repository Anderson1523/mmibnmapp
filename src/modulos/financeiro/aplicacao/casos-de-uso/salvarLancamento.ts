/**
 * SALVAR LANÇAMENTO — cria uma saída nova ou atualiza um lançamento.
 * Regras:
 *  - lançamento novo é sempre SAÍDA (entradas vêm das doações confirmadas);
 *  - ao editar, o tipo e o comprovante antigo são mantidos se nada mudar;
 *  - o comprovante novo também vai para o Drive do ADM, quando possível.
 */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { nomeDoArquivoDoComprovante, pastaDoComprovante, pastaNoDrive, validarLancamento } from '../../dominio/lancamento';
import type { DadosDoLancamento, Lancamento } from '../../dominio/tipos';
import type { PortasDoFinanceiro } from '../portas';

export interface EntradaDoLancamento {
  /** Lançamento que está sendo editado; vazio = nova saída. */
  lancamentoAtual: Lancamento | null;
  descricao: string;
  valor: number;
  data: string;
  comprovante: File | null;
}

export async function salvarLancamento(
  portas: Pick<PortasDoFinanceiro, 'lancamentos' | 'arquivos' | 'sessao'>,
  entrada: EntradaDoLancamento,
): Promise<Resultado<'criado' | 'atualizado'>> {
  const erro = validarLancamento(entrada.descricao, entrada.valor, entrada.data);
  if (erro) return falha(erro);
  const autor = portas.sessao.usuarioAtual();
  if (!autor) return falha('Entre no app novamente para salvar.');

  const atual = entrada.lancamentoAtual;
  const tipo = atual?.tipo ?? 'saida';
  let anexo = { url: atual?.anexo_url || '', drive: atual?.anexo_drive || '' };
  if (entrada.comprovante) {
    anexo = await portas.arquivos.enviarComCopiaNoDrive(
      pastaDoComprovante(tipo),
      entrada.comprovante,
      pastaNoDrive(tipo),
      nomeDoArquivoDoComprovante(tipo),
    );
  }

  const dados: DadosDoLancamento = {
    tipo,
    descricao: entrada.descricao.trim(),
    valor: entrada.valor,
    data: entrada.data,
    anexo_url: anexo.url,
    anexo_drive: anexo.drive,
  };
  if (atual) {
    await portas.lancamentos.atualizar(atual.id, dados);
    return sucesso('atualizado');
  }
  await portas.lancamentos.criar(dados, autor);
  return sucesso('criado');
}
