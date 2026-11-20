/** Metrônomo / afinador do app antigo. */
import { abrirFerramentas } from '@/ponte/appAntigo';
import type { Ferramentas } from '../aplicacao/portas';

export const ferramentasDoAppAntigo: Ferramentas = {
  abrir: abrirFerramentas,
};
