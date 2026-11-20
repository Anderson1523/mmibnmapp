/**
 * TIPOS DO HISTÓRICO DE MÚSICAS CANTADAS
 *
 * Há duas formas dos dados:
 *  - RegistroCantado: como o app guarda para MOSTRAR (campos curtos m, a, e…).
 *  - RegistroEditavel: como a tabela "musicas_cantadas" guarda para EDITAR.
 *  - RegistroDerivado: o registro já processado (data entendida, letra, culto…).
 */

/** Um registro como vem da lista de exibição (MUSICAS_CANTADAS). */
export interface RegistroCantado {
  /** Música (título). */
  m: string;
  /** Artista. */
  a?: string;
  /** Evento/culto (texto). */
  e?: string;
  /** Data crua (pode ter várias, ex.: "31/12\n01/01/2026"). */
  d?: string;
  /** Dia da semana (cru). */
  di?: string;
  /** Tom. */
  t?: string;
  /** Link (web/YouTube). */
  w?: string;
  cantor?: string;
}

/** Um registro da tabela "musicas_cantadas" (para o ADM editar). */
export interface RegistroEditavel {
  id: string;
  musica?: string;
  artista?: string;
  data?: string;
  dia?: string;
  evento?: string;
  tom?: string;
  web?: string;
  cantor?: string;
  ordem?: number;
}

/** Dados que o ADM salva ao editar um registro. */
export interface DadosDoRegistro {
  musica: string;
  artista: string;
  data: string;
  dia: string;
  evento: string;
  tom: string;
  web: string;
  cantor: string;
}

/** Um registro já processado, pronto para filtrar e mostrar. */
export interface RegistroDerivado {
  registro: RegistroCantado;
  /** Posição original (desempate de ordenação). */
  indice: number;
  /** Data entendida (ou null). */
  quando: Date | null;
  data: string;
  mes: string;
  ano: string;
  letra: string;
  artista: string;
  culto: string;
  evento: string;
  tema: string;
  cantor: string;
  dia: string;
  /** Texto para a busca (tudo junto, sem acento). */
  busca: string;
}

export type Ordenacao = 'recentes' | 'antigas' | 'az' | 'mais';

/** Os filtros da tela. */
export interface FiltrosDasCantadas {
  busca: string;
  letra: string;
  artista: string;
  culto: string;
  evento: string;
  mes: string;
  ano: string;
  data: string;
  dia: string;
  tema: string;
  ordem: Ordenacao;
}
