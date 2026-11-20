/** Buscas e permissões do inventário. */
import type { Equipamento, MovimentacaoDoLog } from '../../dominio/tipos';
import type { PortasDoInventario } from '../portas';

export const SETOR_INVENTARIO = 'inventario';

/** Pode cadastrar, editar e apagar equipamentos? */
export function podeCuidarDoInventario(portas: Pick<PortasDoInventario, 'sessao'>): boolean {
  return portas.sessao.podeCuidarDoSetor(SETOR_INVENTARIO);
}

export function buscarEquipamentos(portas: Pick<PortasDoInventario, 'equipamentos'>): Promise<Equipamento[]> {
  return portas.equipamentos.buscarTodos();
}

/** O histórico só é buscado para quem cuida do inventário. */
export function buscarLog(portas: Pick<PortasDoInventario, 'log' | 'sessao'>, limite = 60): Promise<MovimentacaoDoLog[]> {
  if (!podeCuidarDoInventario(portas)) return Promise.resolve([]);
  return portas.log.buscarUltimas(limite);
}

export function vigiarMudancas(portas: Pick<PortasDoInventario, 'vigiar'>, aoMudar: () => void): () => void {
  return portas.vigiar(aoMudar);
}
