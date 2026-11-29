/** Um hino do HCC (Hinário para o Culto Cristão). */
export interface HinoHcc {
  n: number;
  titulo: string;
  /** Tom original do hino (ex.: "G", "Em"); vazio se desconhecido. */
  tom: string;
  /** A cifra em texto livre; vazio quando só há a partitura em PDF. */
  texto: string;
  /** Tem página de partitura (PDF) no site da Coletânea HCC. */
  site: boolean;
  /** Id ou link de um vídeo no YouTube; vazio se não houver. */
  youtube: string;
}
