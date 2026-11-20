/**
 * TODOS OS CASOS DE USO DO INVENTÁRIO, prontos para a tela usar.
 * Recebe as portas uma vez e devolve as ações já "ligadas" a elas.
 */
import { apagarEquipamento } from './casos-de-uso/apagarEquipamento';
import { buscarEquipamentos, buscarLog, podeCuidarDoInventario, vigiarMudancas } from './casos-de-uso/consultarInventario';
import { salvarEquipamento, type EntradaDoEquipamento } from './casos-de-uso/salvarEquipamento';
import type { ListasPersonalizadas } from '../dominio/tipos';
import type { PortasDoInventario } from './portas';

export function criarCasosDeUsoDoInventario(portas: PortasDoInventario) {
  return {
    podeCuidarDoInventario: () => podeCuidarDoInventario(portas),
    buscarEquipamentos: () => buscarEquipamentos(portas),
    buscarLog: (limite?: number) => buscarLog(portas, limite),
    vigiarMudancas: (aoMudar: () => void) => vigiarMudancas(portas, aoMudar),
    lerListas: (): ListasPersonalizadas => portas.listas.ler(),
    salvarEquipamento: (entrada: EntradaDoEquipamento) => salvarEquipamento(portas, entrada),
    apagarEquipamento: (id: string) => apagarEquipamento(portas, id),
  };
}

export type CasosDeUsoDoInventario = ReturnType<typeof criarCasosDeUsoDoInventario>;
