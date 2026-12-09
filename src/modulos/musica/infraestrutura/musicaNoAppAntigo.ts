/** IMPLEMENTAÇÕES DAS PORTAS DA MÚSICA — tudo via app antigo / Supabase. */
import {
  abrirEstatisticasDaMusica,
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
import type { AcoesDaMusica, CultoAoVivo, Favoritos, Partituras, RepositorioDeMusicas } from '../aplicacao/portas';
import type { MusicaDoCadastro } from '../dominio/tipos';

export const musicasNoAppAntigo: RepositorioDeMusicas = {
  obter(id) {
    const m = obterMusicaDoApp(id);
    if (!m) return null;
    return {
      id: m.id,
      titulo: m.titulo || '',
      artista: m.artista,
      cifra: m.cifra,
      letra: m.letra,
      youtube: m.youtube,
      audios: m.audios,
      publicada: m.publicada,
    };
  },
};

export const favoritosNoAppAntigo: Favoritos = {
  eh: ehMusicaFavorita,
  alternar: alternarMusicaFavorita,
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
