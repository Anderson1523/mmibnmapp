/** MÓDULO ACADEMIA — ponto de entrada. go('academia') abre a tela React. */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaAcademia } from './apresentacao/TelaAcademia';
import { montarAcademia } from './montagem';

export function iniciarModuloAcademia(): void {
  const casosDeUso = montarAcademia();
  registrarTela('academia', () => <TelaAcademia casosDeUso={casosDeUso} />);
}
