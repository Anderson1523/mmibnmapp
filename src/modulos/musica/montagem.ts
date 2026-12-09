/** MONTAGEM DO MÓDULO MÚSICA — encaixa as portas reais nos casos de uso. */
import { sessaoDoAppAntigo } from '@/compartilhado/infraestrutura/sessaoDoAppAntigo';
import { criarCasosDeUsoDaMusica, type CasosDeUsoDaMusica } from './aplicacao/casosDeUsoDaMusica';
import type { PortasDaMusica } from './aplicacao/portas';
import {
  acoesNoAppAntigo,
  aoVivoNoAppAntigo,
  cadastroNoAppAntigo,
  favoritosNoAppAntigo,
  hinosFavoritosDosHinarios,
  musicasNoAppAntigo,
  partiturasNoAppAntigo,
} from './infraestrutura/musicaNoAppAntigo';

export function criarPortasReais(): PortasDaMusica {
  return {
    musicas: musicasNoAppAntigo,
    favoritos: favoritosNoAppAntigo,
    partituras: partiturasNoAppAntigo,
    acoes: acoesNoAppAntigo,
    aoVivo: aoVivoNoAppAntigo,
    cadastro: cadastroNoAppAntigo,
    hinosFavoritos: hinosFavoritosDosHinarios,
    sessao: sessaoDoAppAntigo,
  };
}

export function montarMusica(): CasosDeUsoDaMusica {
  return criarCasosDeUsoDaMusica(criarPortasReais());
}
