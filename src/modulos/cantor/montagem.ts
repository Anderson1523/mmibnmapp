/** MONTAGEM DO MÓDULO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDoCantor, type CasosDeUsoDoCantor } from './aplicacao/casosDeUsoDoCantor';
import type { PortasDoCantor } from './aplicacao/portas';
import { fonteDeEdicoes, fonteDeLinks, vigiaDoCantor } from './infraestrutura/edicoesELinks';
import { favoritosDoCantor } from './infraestrutura/favoritos';
import { aberturasExternas, fonteDeHinos, tomDoCultoDoApp } from './infraestrutura/fontesDoAppAntigo';
import { preferenciasLocais } from './infraestrutura/preferenciasLocais';

export function criarPortasReais(): PortasDoCantor {
  return {
    hinos: fonteDeHinos,
    tomDoCulto: tomDoCultoDoApp,
    preferencias: preferenciasLocais,
    favoritos: favoritosDoCantor,
    edicoes: fonteDeEdicoes,
    links: fonteDeLinks,
    externas: aberturasExternas,
    vigia: vigiaDoCantor,
    sessao: sessaoDoAppAntigo,
  };
}

export function montarCantor(): CasosDeUsoDoCantor {
  return criarCasosDeUsoDoCantor(criarPortasReais());
}
