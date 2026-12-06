/** MÓDULO PERFIL — ponto de entrada. go('perfil') abre a tela React. */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaPerfil } from './apresentacao/TelaPerfil';
import { montarPerfil } from './montagem';

export function iniciarModuloPerfil(): void {
  const casosDeUso = montarPerfil();
  registrarTela('perfil', () => <TelaPerfil casosDeUso={casosDeUso} />);
}
