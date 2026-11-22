/** PORTAS DO MÓDULO DE ACORDES. */
import type { NotaParaTocar } from '../dominio/tipos';

export type Instrumento = 'violao' | 'piano';

/** Toca os acordes no aparelho (violão ou piano). */
export interface TocadorDeAcordes {
  tocar(instrumento: Instrumento, notas: NotaParaTocar[]): Promise<void>;
  /** Pré-carrega amostras de algumas notas (opcional, deixa o toque instantâneo). */
  preCarregar(instrumento: Instrumento, midis: number[]): void;
}
