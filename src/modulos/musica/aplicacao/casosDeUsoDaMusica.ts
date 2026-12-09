/**
 * CASOS DE USO DA MÚSICA (leitor)
 * A leitura (cifra/letra/áudio, favoritos, zoom) é React; as ações de ADM e
 * integrações (editar, projetar, WhatsApp, estatísticas, ao vivo) delegam ao
 * app antigo pelas portas.
 */
import type { EstadoAoVivo, MusicaDoCadastro } from '../dominio/tipos';
import type { GrupoDeHinosFavoritos, PortasDaMusica } from './portas';

export function criarCasosDeUsoDaMusica(portas: PortasDaMusica) {
  return {
    obter: (id: string): MusicaDoCadastro | null => portas.musicas.obter(id),
    listar: (): MusicaDoCadastro[] => portas.musicas.listar(),
    ehAdministrador: (): boolean => portas.sessao.ehAdministrador(),
    /** Pode importar músicas e buscar cifras (principal ou setor liberado). */
    podeImportar: (): boolean => portas.sessao.podeCuidarDoSetor('importar'),
    /** Pode marcar várias e excluir (ADM com a seção Músicas liberada). */
    podeExcluirVarias: (): boolean => portas.sessao.ehAdministrador() && portas.sessao.podeCuidarDoSetor('musicas'),

    ehFavorita: (id: string): boolean => portas.favoritos.eh(id),
    alternarFavorita: (id: string): boolean => portas.favoritos.alternar(id),
    /** As músicas favoritas, em ordem de título. */
    listarFavoritas: (): MusicaDoCadastro[] => {
      const ids = new Set(portas.favoritos.listar());
      return portas.musicas
        .listar()
        .filter((m) => ids.has(m.id))
        .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'));
    },
    listarHinosFavoritos: (): Promise<GrupoDeHinosFavoritos[]> => portas.hinosFavoritos.listar(),

    adicionarMusica: (): void => portas.cadastro.adicionar(),
    verTitulosParecidos: (): void => portas.cadastro.verTitulosParecidos(),
    importarMusicas: (): void => portas.cadastro.importar(),
    buscarCifras: (): void => portas.cadastro.buscarCifras(),
    excluirVarias: (ids: string[]): Promise<number> => portas.cadastro.excluirVarias(ids),
    avisar: (mensagem: string): void => portas.cadastro.avisar(mensagem),

    partituraDe: (musica: MusicaDoCadastro): string => portas.partituras.de(musica),
    abrirPartitura: (endereco: string, titulo: string): void => portas.partituras.abrir(endereco, titulo),

    editarCifra: (id: string): void => portas.acoes.editarCifra(id),
    excluirCifra: (id: string): void => portas.acoes.excluirCifra(id),
    enviarParaSetlist: (id: string): void => portas.acoes.enviarParaSetlist(id),
    projetar: (id: string): void => portas.acoes.projetar(id),
    compartilharWhatsapp: (id: string, aba?: string): void => portas.acoes.compartilharWhatsapp(id, aba),
    abrirEstatisticas: (titulo: string): void => portas.acoes.abrirEstatisticas(titulo),

    estadoAoVivo: (): EstadoAoVivo => portas.aoVivo.estado(),
    iniciarAoVivo: (id: string, aba?: string): void => portas.aoVivo.iniciar(id, aba),
    trocarAoVivo: (id: string, aba?: string): void => portas.aoVivo.trocar(id, aba),
    encerrarAoVivo: (): void => portas.aoVivo.encerrar(),
  };
}

export type CasosDeUsoDaMusica = ReturnType<typeof criarCasosDeUsoDaMusica>;
