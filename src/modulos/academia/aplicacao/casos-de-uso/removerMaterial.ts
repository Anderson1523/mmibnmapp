/** Remove um material da academia. */
import type { PortasDaAcademia } from '../portas';

export function removerMaterial(portas: Pick<PortasDaAcademia, 'materiais'>, id: string): Promise<void> {
  return portas.materiais.remover(id);
}
