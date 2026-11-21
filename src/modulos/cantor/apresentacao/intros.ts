/** Quais hinos têm imagem de introdução (cc-intro/pNNN.jpg). */
import type { Hino } from '../dominio/tipos';

/** Hinos sem imagem de intro no PDF de origem (não mostrar bloco quebrado). */
const SEM_INTRO = new Set([
  1, 38, 58, 61, 116, 138, 139, 273, 279, 304, 319, 322, 323, 325, 326, 328, 329, 330, 342, 344,
  357, 358, 359, 360, 362, 377, 383, 393, 394, 410, 411, 431, 442, 453, 503, 504, 509, 538, 551, 576, 579,
]);

export function introExiste(hino: Hino): boolean {
  return !hino.missing && !SEM_INTRO.has(hino.n);
}
