/** Apaga um equipamento do inventário (o banco registra no histórico). */
import type { PortasDoInventario } from '../portas';

export function apagarEquipamento(portas: Pick<PortasDoInventario, 'equipamentos'>, id: string): Promise<void> {
  return portas.equipamentos.apagar(id);
}
