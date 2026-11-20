/** MÓDULO ENSAIOS — ponto de entrada. go('ensaios') abre a tela React. */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaEnsaios } from './apresentacao/TelaEnsaios';
import { montarEnsaios } from './montagem';

export function iniciarModuloEnsaios(): void {
  const casosDeUso = montarEnsaios();
  registrarTela('ensaios', () => <TelaEnsaios casosDeUso={casosDeUso} />);
}
