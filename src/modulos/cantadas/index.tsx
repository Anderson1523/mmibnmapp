/**
 * MÓDULO MÚSICAS CANTADAS — ponto de entrada.
 * Registra a tela e instala a ponte de estatísticas para os hinários antigos.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaCantadas } from './apresentacao/TelaCantadas';
import { montarCantadas } from './montagem';
import { instalarPonteDeEstatisticas } from './pontes/pontearEstatisticasMusica';

export function iniciarModuloCantadas(): void {
  const casosDeUso = montarCantadas();
  registrarTela('cantadas', () => <TelaCantadas casosDeUso={casosDeUso} />);
  // Cantor/Harpa/HCC (ainda antigos) abrem as estatísticas por esta ponte.
  instalarPonteDeEstatisticas(casosDeUso);
}
