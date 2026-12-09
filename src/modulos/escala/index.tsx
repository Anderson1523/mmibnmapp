/**
 * MÓDULO ESCALA — ponto de entrada.
 * Registra a rota 'escala'. A importação da planilha e a confirmação de
 * presença seguem pelo app antigo (gravação + notificações). O escala.js
 * antigo continua carregado: ele corrige a "semana vigente" que o resto do
 * app antigo (avisos, central, início) ainda usa.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaEscala } from './apresentacao/TelaEscala';
import { montarEscala } from './montagem';

export function iniciarModuloEscala(): void {
  const casosDeUso = montarEscala();
  registrarTela('escala', () => <TelaEscala casosDeUso={casosDeUso} />, { secao: 'escala' });
}
