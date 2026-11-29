/** MONTAGEM DO HINÁRIO — encaixa as implementações reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDoCantor, type CasosDeUsoDoCantor } from './aplicacao/casosDeUsoDoCantor';
import type { ConfiguracaoDoHinario } from './aplicacao/configuracaoDoHinario';
import type { PortasDoCantor } from './aplicacao/portas';
import { criarFonteDeEdicoes, criarFonteDeLinks, criarVigia } from './infraestrutura/edicoesELinks';
import { criarFavoritos } from './infraestrutura/favoritos';
import { criarAberturasExternas, criarFonteDeHinos, tomDoCultoDoApp } from './infraestrutura/fontesDoAppAntigo';
import { criarPreferenciasLocais } from './infraestrutura/preferenciasLocais';

export function criarPortasReais(config: ConfiguracaoDoHinario): PortasDoCantor {
  return {
    hinos: criarFonteDeHinos(config),
    tomDoCulto: tomDoCultoDoApp,
    preferencias: criarPreferenciasLocais(config.chaveDePreferencias),
    favoritos: criarFavoritos(config.favoritos),
    edicoes: criarFonteDeEdicoes(config.edicoes),
    links: criarFonteDeLinks(config.links),
    externas: criarAberturasExternas(config),
    vigia: criarVigia(config),
    sessao: sessaoDoAppAntigo,
  };
}

/** Monta os casos de uso de um hinário a partir da sua configuração. */
export function montarHinario(config: ConfiguracaoDoHinario): CasosDeUsoDoCantor {
  return criarCasosDeUsoDoCantor(criarPortasReais(config), config);
}
