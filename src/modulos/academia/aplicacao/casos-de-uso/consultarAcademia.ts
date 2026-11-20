/** Buscar materiais, permissão e tempo real. */
import { ordenarMateriais } from '../../dominio/material';
import type { Material } from '../../dominio/tipos';
import type { PortasDaAcademia } from '../portas';

/** Só o ADM (acesso total) pode adicionar/editar materiais. */
export function podeEditarAcademia(portas: Pick<PortasDaAcademia, 'sessao'>): boolean {
  return portas.sessao.ehAdministrador();
}

export async function carregarMateriais(portas: Pick<PortasDaAcademia, 'materiais'>): Promise<Material[]> {
  return ordenarMateriais(await portas.materiais.buscarTodos());
}

export function vigiarMudancas(portas: Pick<PortasDaAcademia, 'vigiar'>, aoMudar: () => void): () => void {
  return portas.vigiar(aoMudar);
}
