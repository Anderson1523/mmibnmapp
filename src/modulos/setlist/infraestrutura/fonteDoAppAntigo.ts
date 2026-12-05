/**
 * Liga o domínio do setlist aos dados e ações reais do app antigo (pela ponte).
 * É o único lugar do módulo que conhece a ponte.
 */
import {
  abrirItemDoSetlist,
  compartilharSetlist,
  criarSetlistNovo,
  ehAdministrador,
  montarSetlist,
  novoEventoNoSetlist,
  obterConfigCompleta,
  obterHinoHcc,
  obterHinos,
  obterHinosDaHarpa,
  obterPlaylistLegada,
  projetarSetlistDoCulto,
  listarMusicasDoApp,
} from '@/ponte/appAntigo';
import { abrirHinoNoLeitorReact } from '@/ponte/leitorDeHinos';
import type { AcoesDoCulto } from '../aplicacao/casosDeUsoDoSetlist';
import { numeroDoItem, prefixoDoItem } from '../dominio/itens';
import type { HinoResumo, LeituraDoCulto, MusicaResumo, PlaylistLegada } from '../dominio/tipos';

function acharHino(lista: unknown[], n: number): HinoResumo | null {
  const h = (lista as HinoResumo[]).find((x) => x && Number(x.n) === n);
  return h || null;
}

export const leituraDoAppAntigo: LeituraDoCulto = {
  config: () => obterConfigCompleta(),
  playlistLegada: () => obterPlaylistLegada() as PlaylistLegada | null,
  hinoCantor: (n) => acharHino(obterHinos(), n),
  hinoHarpa: (n) => acharHino(obterHinosDaHarpa(), n),
  hinoHcc: (n) => {
    const h = obterHinoHcc(n);
    return h ? { n: h.n, titulo: h.titulo, tom: h.tom, texto: h.texto } : null;
  },
  musica: (id) => (listarMusicasDoApp().find((m) => m.id === id) as MusicaResumo | undefined) || null,
};

export const acoesDoAppAntigo: AcoesDoCulto = {
  ehAdmin: () => ehAdministrador(),
  // Hinos (cc/hr/hcc) abrem no LEITOR REACT; música do cadastro segue no legado
  // (ainda não há leitor React de música). A barra do culto no hino — navegar
  // pelo setlist, projetar, fixar tom — fica para a fase de ADM.
  abrirItem: (id, contexto) => {
    const numero = numeroDoItem(id);
    if (Number.isFinite(numero) && abrirHinoNoLeitorReact(prefixoDoItem(id), numero)) return;
    abrirItemDoSetlist(id, contexto);
  },
  projetarSetlist: (contexto) => projetarSetlistDoCulto(contexto),
  compartilhar: () => compartilharSetlist(),
  montar: (qual) => montarSetlist(qual),
  criarNovo: () => criarSetlistNovo(),
  novoEvento: (contexto) => novoEventoNoSetlist(contexto),
};
