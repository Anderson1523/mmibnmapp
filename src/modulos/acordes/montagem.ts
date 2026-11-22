/** Montagem do módulo de acordes: entrega o tocador (Web Audio). */
import type { TocadorDeAcordes } from './aplicacao/portas';
import { tocadorWebAudio } from './infraestrutura/tocadorWebAudio';

export function criarTocador(): TocadorDeAcordes {
  return tocadorWebAudio;
}
