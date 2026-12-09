/** IMPLEMENTAÇÕES DAS PORTAS DA MÚSICA — tudo via app antigo / Supabase. */
import {
  abrirEstatisticasDaMusica,
  abrirNovaMusica,
  abrirTitulosParecidos,
  excluirMusicasInteiras,
  irParaPagina,
  listarIdsDeMusicasFavoritas,
  listarMusicasDoApp,
  mostrarAviso,
  type MusicaDoApp,
  abrirPartitura,
  alternarMusicaFavorita,
  compartilharMusicaNoWhatsapp,
  editarCifraDaMusica,
  ehMusicaFavorita,
  encerrarMusicaAoVivo,
  enviarMusicaParaSetlist,
  estadoAoVivo,
  excluirCifraDaMusica,
  iniciarMusicaAoVivo,
  obterMusicaDoApp,
  partituraDaMusica,
  projetarMusica,
  trocarMusicaAoVivo,
} from '@/ponte/appAntigo';
import { fontesDeHinosFavoritos } from '@/ponte/favoritosDeHinos';
import type {
  AcoesDaMusica,
  CadastroDeMusicas,
  CultoAoVivo,
  Favoritos,
  HinosFavoritos,
  Partituras,
  RepositorioDeMusicas,
} from '../aplicacao/portas';
import type { MusicaDoCadastro } from '../dominio/tipos';

function paraMusicaDoCadastro(m: MusicaDoApp): MusicaDoCadastro {
  return {
    id: m.id,
    titulo: m.titulo || '',
    artista: m.artista,
    cifra: m.cifra,
    letra: m.letra,
    youtube: m.youtube,
    audios: m.audios,
    publicada: m.publicada,
    origem: m.origem,
    tema: m.tema,
  };
}

export const musicasNoAppAntigo: RepositorioDeMusicas = {
  obter(id) {
    const m = obterMusicaDoApp(id);
    return m ? paraMusicaDoCadastro(m) : null;
  },
  listar: () => listarMusicasDoApp().map(paraMusicaDoCadastro),
};

export const favoritosNoAppAntigo: Favoritos = {
  eh: ehMusicaFavorita,
  alternar: alternarMusicaFavorita,
  listar: listarIdsDeMusicasFavoritas,
};

export const cadastroNoAppAntigo: CadastroDeMusicas = {
  adicionar: abrirNovaMusica,
  verTitulosParecidos: abrirTitulosParecidos,
  importar: () => irParaPagina('telegram'),
  buscarCifras: () => irParaPagina('cifras'),
  excluirVarias: excluirMusicasInteiras,
  avisar: mostrarAviso,
};

export const hinosFavoritosDosHinarios: HinosFavoritos = {
  async listar() {
    const grupos = await Promise.all(
      fontesDeHinosFavoritos().map(async (fonte) => ({
        hinario: fonte.nome,
        hinos: await fonte.listar().catch(() => []),
        desmarcar: fonte.desmarcar,
        abrir: fonte.abrir,
      })),
    );
    return grupos.filter((g) => g.hinos.length > 0);
  },
};

export const partiturasNoAppAntigo: Partituras = {
  de: (musica: MusicaDoCadastro) => partituraDaMusica(musica),
  abrir: abrirPartitura,
};

export const acoesNoAppAntigo: AcoesDaMusica = {
  editarCifra: editarCifraDaMusica,
  excluirCifra: excluirCifraDaMusica,
  enviarParaSetlist: enviarMusicaParaSetlist,
  projetar: projetarMusica,
  compartilharWhatsapp: compartilharMusicaNoWhatsapp,
  abrirEstatisticas: (titulo) => abrirEstatisticasDaMusica(titulo, ''),
};

export const aoVivoNoAppAntigo: CultoAoVivo = {
  estado: estadoAoVivo,
  iniciar: iniciarMusicaAoVivo,
  trocar: trocarMusicaAoVivo,
  encerrar: encerrarMusicaAoVivo,
};
