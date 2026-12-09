/**
 * CASOS DE USO DO SETLIST (leitura).
 * Junta o domínio (escolher o setlist, info dos itens) com as AÇÕES que ainda
 * moram no app antigo (abrir item, projetar, e o editor de ADM).
 */
import { disponibilidadeDoItem, infoDoItem } from '../dominio/itens';
import { datasDoSetlist, escolherSetlist, listarSetlistsPorSemana, todosOsSetlists, type SetlistComData } from '../dominio/setlist';
import type { InfoDoItem, LeituraDoCulto, Setlist } from '../dominio/tipos';

/** Ações do culto que seguem no app antigo (abrir, projetar, editor de ADM). */
export interface AcoesDoCulto {
  ehAdmin(): boolean;
  abrirItem(id: string, contexto?: string): void;
  projetarSetlist(contexto: string): void;
  compartilhar(): void;
  montar(qual: string): void;
  criarNovo(): void;
  novoEvento(contexto: string): void;
}

export interface SetlistsPorSemana {
  W0: string;
  W1: string;
  semanas: Array<{ semana: string; lista: SetlistComData[] }>;
  anteriores: SetlistComData[];
}

export interface CasosDeUsoDoSetlist {
  obterSetlist(qual?: string): Setlist | null;
  listarPorSemana(): SetlistsPorSemana;
  /** Existe algum setlist com data (nos novos formatos)? */
  temAlgumSetlist(): boolean;
  /** 1ª e última data do setlist (dos eventos, ou início/fim). */
  datas(setlist: Setlist): [string, string];
  info(id: string): InfoDoItem;
  disponibilidade(id: string): string[];
  acoes: AcoesDoCulto;
}

export function criarCasosDeUsoDoSetlist(leitura: LeituraDoCulto, acoes: AcoesDoCulto): CasosDeUsoDoSetlist {
  return {
    obterSetlist: (qual) => escolherSetlist(qual, leitura),
    listarPorSemana: () => listarSetlistsPorSemana(leitura),
    temAlgumSetlist: () => todosOsSetlists(leitura).length > 0,
    datas: datasDoSetlist,
    info: (id) => infoDoItem(id, leitura),
    disponibilidade: (id) => disponibilidadeDoItem(id, leitura),
    acoes,
  };
}
