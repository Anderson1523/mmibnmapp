/**
 * PORTAS DO CANTOR (contratos) — leitor de hinos.
 * (A edição de cifra pelo ADM virá numa etapa seguinte.)
 */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { EdicoesDoCantor } from '../dominio/edicoes';
import type { PreferenciasDoCantor } from '../dominio/preferencias';
import type { Hino } from '../dominio/tipos';

export interface FonteDeHinos {
  lerHinos(): Hino[];
}

/** O deslocamento do "tom do culto" para um item (ex.: "cc:123"). */
export interface TomDoCulto {
  passos(idDoItem: string): number;
}

export interface RepositorioDePreferencias {
  ler(): PreferenciasDoCantor;
  salvar(preferencias: PreferenciasDoCantor): void;
}

export interface RepositorioDeFavoritos {
  /** Números dos hinos favoritados (aparelho + nuvem). */
  ler(): Promise<number[]>;
  definir(numeroDoHino: number, marcado: boolean): Promise<void>;
}

export interface FonteDeEdicoes {
  ler(): Promise<EdicoesDoCantor>;
}

/** Links do YouTube por hino (número → id do vídeo). */
export interface FonteDeLinks {
  ler(): Promise<Record<number, string>>;
}

export interface AberturasExternas {
  partitura(endereco: string, titulo: string): void;
  estatisticas(titulo: string): void;
}

/** Avisa quando o ADM mudar cifras ou links (tempo real). */
export type Vigia = (aoMudar: () => void) => () => void;

export interface PortasDoCantor {
  hinos: FonteDeHinos;
  tomDoCulto: TomDoCulto;
  preferencias: RepositorioDePreferencias;
  favoritos: RepositorioDeFavoritos;
  edicoes: FonteDeEdicoes;
  links: FonteDeLinks;
  externas: AberturasExternas;
  vigia: Vigia;
  sessao: SessaoDoUsuario;
}
