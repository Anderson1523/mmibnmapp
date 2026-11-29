/**
 * TIPOS DO CANTOR CRISTÃO
 * Um hino cifrado: número, título, tom, partes (estrofes e coros) e a letra.
 * Cada linha de uma parte traz os acordes entre colchetes antes da sílaba:
 *   "[G]Ó gratos lou[D7]vemos a [G]Deus"
 */

/** Uma parte do hino: um coro ou uma estrofe. */
export interface ParteDoHino {
  /** "coro" ou "estrofe" (outros valores são tratados como estrofe). */
  tipo: string;
  /** Cada linha, com os acordes entre colchetes. */
  linhas: string[];
}

/** Um hino do Cantor Cristão. */
export interface Hino {
  n: number;
  titulo: string;
  /** Tom original (ex.: "G", "Em", "Bb"). */
  tom?: string;
  ritmo?: string;
  creditos?: string[];
  partes: ParteDoHino[];
  /** Letra pura (sem acordes), para o modo letra. */
  letra?: string;
  /** Hino sem página no PDF de origem. */
  missing?: boolean;
  /** Endereço próprio da partitura, quando o hino traz um (ex.: Harpa). */
  partitura?: string;
}
