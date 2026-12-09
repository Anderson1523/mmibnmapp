/**
 * CASOS DE USO DA MÚSICA (leitor)
 * A leitura (cifra/letra/áudio, favoritos, zoom) é React; as ações de ADM e
 * integrações (editar, projetar, WhatsApp, estatísticas, ao vivo) delegam ao
 * app antigo pelas portas.
 */
import type { EstadoAoVivo, MusicaDoCadastro } from '../dominio/tipos';
import type { PortasDaMusica } from './portas';

export function criarCasosDeUsoDaMusica(portas: PortasDaMusica) {
  return {
    obter: (id: string): MusicaDoCadastro | null => portas.musicas.obter(id),
    ehAdministrador: (): boolean => portas.sessao.ehAdministrador(),

    ehFavorita: (id: string): boolean => portas.favoritos.eh(id),
    alternarFavorita: (id: string): boolean => portas.favoritos.alternar(id),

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
