/**
 * TIPOS DO SETLIST DO CULTO
 * Um "setlist" é a lista de músicas/hinos de uma semana, que pode ter vários
 * eventos (cultos) dentro. Há a semana atual, a próxima, e setlists extras
 * (rascunhos slx_ ou programados por data slq_).
 */

/** Um evento (culto) dentro do setlist. */
export interface Evento {
  id: string;
  nome: string;
  data: string;
  itens: string[];
  concluido?: boolean;
  concluido_em?: string | null;
}

/** Um setlist já normalizado (campos limpos e previsíveis). */
export interface Setlist {
  inicio: string;
  fim: string;
  itens: string[];
  tons: Record<string, number>;
  youtube: string;
  tema: string;
  textoBase: string;
  nome: string;
  eventos: Evento[] | null;
  chave: string;
}

/** A playlist publicada no modelo antigo (DB.playlist), usada como reserva. */
export interface PlaylistLegada {
  publicada?: boolean;
  inicio?: string;
  fim?: string;
  musicas?: string[];
  tema?: string;
  textoBase?: string;
  eventos?: Evento[] | null;
}

/** Dados mínimos de um hino (Cantor/Harpa/HCC) para montar o item. */
export interface HinoResumo {
  n: number;
  titulo: string;
  tom?: string;
  ritmo?: string;
  texto?: string;
}

/** Dados mínimos de uma música do cadastro do app. */
export interface MusicaResumo {
  id: string;
  titulo?: string;
  artista?: string;
  cifra?: string;
  letra?: string;
  audios?: unknown[];
  youtube?: string;
}

/** Como mostrar um item na lista (ícone, título, subtítulo, tom). */
export interface InfoDoItem {
  hino: boolean;
  ic: string;
  t: string;
  s: string;
  tom: string;
}

/**
 * De onde o domínio lê os dados (implementado pela infraestrutura/ponte).
 * Deixa o domínio puro e testável: basta trocar esta leitura por dados falsos.
 */
export interface LeituraDoCulto {
  /** Toda a configuração sincronizada (APP_CFG), p/ enumerar os setlists. */
  config(): Record<string, unknown>;
  /** A playlist antiga (DB.playlist), usada só como reserva. */
  playlistLegada(): PlaylistLegada | null;
  hinoCantor(n: number): HinoResumo | null;
  hinoHarpa(n: number): HinoResumo | null;
  hinoHcc(n: number): HinoResumo | null;
  musica(id: string): MusicaResumo | null;
}
