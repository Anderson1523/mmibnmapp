/** MONTAGEM DO MÓDULO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDosEnsaios, type CasosDeUsoDosEnsaios } from './aplicacao/casosDeUsoDosEnsaios';
import type { PortasDosEnsaios } from './aplicacao/portas';
import { ensaiosNoAppAntigo } from './infraestrutura/ensaiosNoAppAntigo';
import { ferramentasDoAppAntigo } from './infraestrutura/ferramentasDoAppAntigo';

export function criarPortasReais(): PortasDosEnsaios {
  return {
    ensaios: ensaiosNoAppAntigo,
    ferramentas: ferramentasDoAppAntigo,
    sessao: sessaoDoAppAntigo,
  };
}

export function montarEnsaios(): CasosDeUsoDosEnsaios {
  return criarCasosDeUsoDosEnsaios(criarPortasReais());
}
