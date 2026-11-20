/** MONTAGEM DO MÓDULO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDasCantadas, type CasosDeUsoDasCantadas } from './aplicacao/casosDeUsoDasCantadas';
import type { PortasDasCantadas } from './aplicacao/portas';
import { consultaDeTema, fonteDeCantadas, integracaoDeMusicas } from './infraestrutura/fontesDoAppAntigo';
import { repositorioDeRegistros } from './infraestrutura/repositorioDeRegistros';

export function criarPortasReais(): PortasDasCantadas {
  return {
    fonte: fonteDeCantadas,
    temas: consultaDeTema,
    musicas: integracaoDeMusicas,
    registros: repositorioDeRegistros,
    sessao: sessaoDoAppAntigo,
  };
}

export function montarCantadas(): CasosDeUsoDasCantadas {
  return criarCasosDeUsoDasCantadas(criarPortasReais());
}
