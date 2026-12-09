/**
 * CASOS DE USO DO INÍCIO
 * Junta o que a tela inicial mostra: saudação, setlist desta semana (e da
 * próxima), onde o usuário está escalado e os aniversariantes do dia.
 */
import { apararColunas, funcoesDoUsuarioNaSemana, funcoesDoUsuarioNoPeriodo } from '@/modulos/escala/dominio/escala';
import { segundaFeira } from '@/modulos/escala/dominio/datas';
import { isoDeData } from '@/modulos/setlist/dominio/datas';
import type { Setlist } from '@/modulos/setlist/dominio/tipos';
import { aniversariantes, type Aniversariante } from '../dominio/aniversarios';
import type { PortasDoInicio } from './portas';

/** O que mostrar no destaque "SETLIST · ESTA SEMANA". */
export type DestaqueDaSemana =
  | { tipo: 'setlist'; setlist: Setlist; inicio: string; fim: string }
  /** Há setlists, mas não desta semana. */
  | { tipo: 'nao-publicado'; inicio: string; fim: string }
  /** Os setlists ainda estão chegando da nuvem. */
  | { tipo: 'carregando'; inicio: string; fim: string }
  | { tipo: 'nenhum' };

export interface ProximaSemana {
  setlist: Setlist;
  /** Funções do usuário na próxima semana ('' = não está escalado). */
  escalado: string;
}

export function criarCasosDeUsoDoInicio(portas: PortasDoInicio) {
  const usuario = () => portas.sessao.usuarioAtual();
  const escala = () => apararColunas(portas.escala.ler());

  function semanaAtual(agora: Date): { inicio: string; fim: string } {
    const segunda = segundaFeira(agora);
    const domingo = new Date(segunda);
    domingo.setDate(segunda.getDate() + 6);
    return { inicio: isoDeData(segunda), fim: isoDeData(domingo) };
  }

  return {
    setlist: portas.setlist,

    primeiroNome: (): string => (usuario()?.nome || '').split(' ')[0],

    destaqueDaSemana(agora = new Date()): DestaqueDaSemana {
      const sl = portas.setlist.obterSetlist('');
      if (sl) {
        const [inicio, fim] = portas.setlist.datas(sl);
        return { tipo: 'setlist', setlist: sl, inicio, fim };
      }
      if (portas.setlist.temAlgumSetlist()) return { tipo: 'nao-publicado', ...semanaAtual(agora) };
      if (!portas.configuracaoCarregada()) return { tipo: 'carregando', ...semanaAtual(agora) };
      return { tipo: 'nenhum' };
    },

    proximaSemana(agora = new Date()): ProximaSemana | null {
      const sl = portas.setlist.obterSetlist('prox');
      if (!sl) return null;
      return { setlist: sl, escalado: funcoesDoUsuarioNoPeriodo(escala(), usuario()?.nome, sl.inicio, sl.fim, agora) };
    },

    minhasFuncoesNaSemana: (agora = new Date()): string => funcoesDoUsuarioNaSemana(escala(), usuario()?.nome, agora),

    aniversariantesDeHoje: (agora = new Date()): Aniversariante[] =>
      aniversariantes(portas.sessao.listarUsuarios(), 0, agora),

    irPara: (pagina: string): void => portas.navegacao.irPara(pagina),
    abrirSetlist: (qual: string): void => portas.navegacao.abrirSetlist(qual),
  };
}

export type CasosDeUsoDoInicio = ReturnType<typeof criarCasosDeUsoDoInicio>;
