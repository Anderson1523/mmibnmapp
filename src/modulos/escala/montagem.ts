/** MONTAGEM DO MÓDULO ESCALA — encaixa as portas reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDaEscala, type CasosDeUsoDaEscala } from './aplicacao/casosDeUsoDaEscala';
import {
  escalaNoAppAntigo,
  preferenciasNoAparelho,
  presencasNoAppAntigo,
  servicosDoAppAntigo,
} from './infraestrutura/escalaNoAppAntigo';

export function montarEscala(): CasosDeUsoDaEscala {
  return criarCasosDeUsoDaEscala({
    escala: escalaNoAppAntigo,
    preferencias: preferenciasNoAparelho,
    presencas: presencasNoAppAntigo,
    servicos: servicosDoAppAntigo,
    sessao: sessaoDoAppAntigo,
  });
}
