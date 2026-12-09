/**
 * MÓDULO INÍCIO — ponto de entrada.
 * Registra a rota 'inicio' (a primeira tela do app). As rotas antigas que
 * reaproveitam o Início (ferramentas, ajuda) chamam ROTAS.inicio() e por isso
 * passam a mostrar esta tela também.
 */
import { irParaPagina } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import { TelaInicio } from './apresentacao/TelaInicio';
import { montarInicio } from './montagem';

export function iniciarModuloInicio(): void {
  const casosDeUso = montarInicio();
  registrarTela('inicio', () => <TelaInicio casosDeUso={casosDeUso} />);
  redesenharSeOInicioAntigoEstiverNaTela();
}

/**
 * O app antigo abre no Início antes de o React carregar. Se o Início antigo
 * ainda está na tela, abrimos de novo — agora com a tela React.
 */
function redesenharSeOInicioAntigoEstiverNaTela(): void {
  const atalhos = document.querySelector('#content .pl-acesso');
  if (atalhos && !atalhos.closest('.tela-react')) irParaPagina('inicio');
}
