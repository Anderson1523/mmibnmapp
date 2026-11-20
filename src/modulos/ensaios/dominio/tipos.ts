/**
 * TIPOS DOS ENSAIOS
 * Toda a lista de ensaios é guardada junta, na configuração "ensaios".
 */

/** Uma música ensaiada, com o tempo somado (em milissegundos). */
export interface MusicaDoEnsaio {
  n: string;
  ms: number;
}

/** Um ensaio: data, nome, quem esteve presente e as músicas. */
export interface Ensaio {
  id: string;
  data: string;
  nome: string;
  /** E-mails dos membros presentes. */
  presentes: string[];
  musicas: MusicaDoEnsaio[];
  criado?: string;
}
