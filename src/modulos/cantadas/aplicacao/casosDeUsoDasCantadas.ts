/**
 * CASOS DE USO DO HISTÓRICO DE MÚSICAS
 * A leitura (derivar a lista) e as estatísticas de uma música; a exportação
 * CSV; e o CRUD de registros do ADM.
 */
import { falha, sucesso, type Resultado } from '@/compartilhado/aplicacao/resultado';
import { dataDoEditorEhValida, gerarCsvDasCantadas } from '../dominio/csv';
import { estatisticasDaMusica, type EstatisticasDaMusica } from '../dominio/estatisticas';
import { derivarTodos, filtrar } from '../dominio/registro';
import type { DadosDoRegistro, FiltrosDasCantadas, RegistroDerivado, RegistroEditavel } from '../dominio/tipos';
import type { PortasDasCantadas } from './portas';

export function criarCasosDeUsoDasCantadas(portas: PortasDasCantadas) {
  /** Lê a lista e já a processa (data entendida, culto, tema…). */
  function carregarHistorico(): RegistroDerivado[] {
    return derivarTodos(portas.fonte.lerRegistros(), (titulo) => portas.temas.tema(titulo));
  }

  return {
    ehAdmin: () => portas.sessao.ehAdministrador(),
    carregarHistorico,
    abrirMusica: (titulo: string, artista: string) => portas.musicas.abrir(titulo, artista),
    classificarTitulo: (titulo: string) => portas.musicas.classificar(titulo),

    /** Estatísticas de uma música (usado na tela e pela ponte dos hinários). */
    estatisticasDaMusica: (nome: string, hinario?: string): EstatisticasDaMusica | null =>
      estatisticasDaMusica(carregarHistorico(), nome, hinario),

    /** Monta o CSV dos registros que passam pelos filtros. */
    exportarCsv: (filtros: FiltrosDasCantadas): Resultado<string> => {
      const linhas = filtrar(carregarHistorico(), filtros);
      if (!linhas.length) return falha('Nada para exportar.');
      return sucesso(gerarCsvDasCantadas(linhas));
    },

    /* ---- edição (ADM) ---- */
    buscarRegistrosEditaveis: (): Promise<RegistroEditavel[]> => portas.registros.buscarTodos(),

    salvarRegistro: async (id: string, dados: DadosDoRegistro): Promise<Resultado> => {
      if (!dados.musica.trim()) return falha('Informe a música.');
      if (!dataDoEditorEhValida(dados.data)) return falha('Data no formato dd/mm/aaaa (ou vazio).');
      await portas.registros.atualizar(id, dados);
      return sucesso(undefined);
    },

    excluirRegistro: (id: string): Promise<void> => portas.registros.excluir(id),

    /** Pede ao app para reconstruir a lista após uma edição. */
    ressincronizar: () => portas.musicas.ressincronizar(),
  };
}

export type CasosDeUsoDasCantadas = ReturnType<typeof criarCasosDeUsoDasCantadas>;
