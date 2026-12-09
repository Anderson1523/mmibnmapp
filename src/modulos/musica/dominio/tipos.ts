/** TIPOS DA MÚSICA DO CADASTRO (leitor). */

export type AbaDaMusica = 'cifra' | 'letra' | 'audio';

export interface AudioDaMusica {
  nome: string;
  url: string;
}

export interface MusicaDoCadastro {
  id: string;
  titulo: string;
  artista?: string;
  cifra?: string;
  letra?: string;
  youtube?: string;
  audios?: AudioDaMusica[];
  publicada?: boolean;
  /** Como entrou no cadastro: 'telegram' (importada) ou do culto (padrão). */
  origem?: string;
  tema?: string;
}

/** Estado do "culto ao vivo" (recurso de ADM; segue no legado). */
export interface EstadoAoVivo {
  ativo: boolean;
  musica_id?: string;
  aba?: string;
}
