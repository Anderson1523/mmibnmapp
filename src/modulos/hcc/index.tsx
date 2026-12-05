/**
 * MÓDULO HCC (Hinário para o Culto Cristão) — ponto de entrada.
 * Registra a tela React no lugar da lista antiga (ROTAS['hcc']). O código
 * antigo do HCC (extras.js) segue carregado por enquanto, por causa da edição
 * de cifra do ADM e do uso pelo Setlist/Culto (window.hccAbrir).
 */
import { irParaPagina } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import { registrarLeitorDeHino } from '@/ponte/leitorDeHinos';
import { TelaHcc } from './apresentacao/TelaHcc';
import { aberturaDoHcc } from './apresentacao/aberturaDoHcc';
import { montarHcc } from './montagem';

export function iniciarModuloHcc(): void {
  const casosDeUso = montarHcc();
  registrarTela('hcc', () => <TelaHcc casosDeUso={casosDeUso} />);
  // Abrir um hino do HCC (ex.: um item do Setlist) no leitor React.
  registrarLeitorDeHino('hcc', (numero) => {
    aberturaDoHcc.pedirAbrir(numero);
    irParaPagina('hcc');
  });
}
