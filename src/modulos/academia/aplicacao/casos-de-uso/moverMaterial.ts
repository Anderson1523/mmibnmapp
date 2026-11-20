/**
 * MOVER MATERIAL para cima (-1) ou para baixo (+1) na lista da seção.
 * Normaliza a ordem e troca a posição de dois materiais vizinhos.
 */
import { materiaisDaSecao } from '../../dominio/material';
import type { Material } from '../../dominio/tipos';
import type { PortasDaAcademia } from '../portas';

export async function moverMaterial(
  portas: Pick<PortasDaAcademia, 'materiais'>,
  entrada: { materiais: Material[]; id: string; direcao: -1 | 1 },
): Promise<void> {
  const lista = materiaisDaSecao(entrada.materiais, acharSecaoDoMaterial(entrada.materiais, entrada.id));
  const i = lista.findIndex((material) => material.id === entrada.id);
  const j = i + entrada.direcao;
  if (i < 0 || j < 0 || j >= lista.length) return;

  // A ordem passa a ser a posição na lista; os dois vizinhos trocam.
  await portas.materiais.atualizar(lista[i].id, { ordem: j });
  await portas.materiais.atualizar(lista[j].id, { ordem: i });
}

function acharSecaoDoMaterial(materiais: Material[], id: string): string {
  return materiais.find((material) => material.id === id)?.secao ?? '';
}
