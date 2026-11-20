/**
 * MÓDULO INVENTÁRIO — ponto de entrada.
 * Monta os casos de uso e liga a tela ao menu: go('inventario') abre a tela React.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaInventario } from './apresentacao/TelaInventario';
import { montarInventario } from './montagem';

export function iniciarModuloInventario(): void {
  const casosDeUso = montarInventario();
  registrarTela('inventario', () => <TelaInventario casosDeUso={casosDeUso} />, { secao: 'inventario' });
}
