/**
 * MÓDULO CANTOR CRISTÃO (leitor) — ponto de entrada.
 * Registra a tela React no lugar da lista antiga. O cantor.js antigo
 * continua carregado por enquanto (edição de cifra, favoritos unificados
 * e a API window.Cantor), até a etapa de edição ser migrada.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaCantor } from './apresentacao/TelaCantor';
import { montarCantor } from './montagem';

export function iniciarModuloCantor(): void {
  const casosDeUso = montarCantor();
  registrarTela('cantor', () => <TelaCantor casosDeUso={casosDeUso} />);
}
