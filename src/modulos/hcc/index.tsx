/**
 * MÓDULO HCC (Hinário para o Culto Cristão) — ponto de entrada.
 * Registra a tela React no lugar da lista antiga (ROTAS['hcc']). O código
 * antigo do HCC (extras.js) segue carregado por enquanto, por causa da edição
 * de cifra do ADM e do uso pelo Setlist/Culto (window.hccAbrir).
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaHcc } from './apresentacao/TelaHcc';
import { montarHcc } from './montagem';

export function iniciarModuloHcc(): void {
  const casosDeUso = montarHcc();
  registrarTela('hcc', () => <TelaHcc casosDeUso={casosDeUso} />);
}
