/** MONTAGEM DO MÓDULO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDoPerfil, type CasosDeUsoDoPerfil } from './aplicacao/casosDeUsoDoPerfil';
import type { PortasDoPerfil } from './aplicacao/portas';
import { aparenciaDoAppAntigo } from './infraestrutura/aparenciaDoAppAntigo';
import { perfilNoAppAntigo } from './infraestrutura/perfilNoAppAntigo';
import { servicosDoAppAntigo } from './infraestrutura/servicosDoAppAntigo';

export function criarPortasReais(): PortasDoPerfil {
  return {
    perfil: perfilNoAppAntigo,
    aparencia: aparenciaDoAppAntigo,
    app: servicosDoAppAntigo,
    sessao: sessaoDoAppAntigo,
  };
}

export function montarPerfil(): CasosDeUsoDoPerfil {
  return criarCasosDeUsoDoPerfil(criarPortasReais());
}
