/** Planilha CSV dos lançamentos do mês (só para quem cuida do financeiro). */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { gerarPlanilhaCsv, nomeDoArquivoDaPlanilha } from '../../dominio/planilha';
import type { Lancamento } from '../../dominio/tipos';

export function gerarPlanilhaDoMes(entrada: {
  lancamentosDoMes: Lancamento[];
  mes: string;
  podeCuidar: boolean;
}): Resultado<{ nomeDoArquivo: string; conteudo: string }> {
  if (!entrada.podeCuidar) return falha('Sem permissão.');
  if (!entrada.lancamentosDoMes.length) return falha('Nenhum lançamento neste mês.');
  return sucesso({ nomeDoArquivo: nomeDoArquivoDaPlanilha(entrada.mes), conteudo: gerarPlanilhaCsv(entrada.lancamentosDoMes) });
}
