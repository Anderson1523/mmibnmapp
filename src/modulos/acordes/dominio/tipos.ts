/** Tipos do motor de acordes. */

/** Um acorde entendido: raiz, tipo, notas e classes de altura. */
export interface Acorde {
  raiz: string;
  tipo: string;
  nome: string;
  desc: string;
  /** Intervalos em semitons a partir da raiz. */
  intervalos: number[];
  /** Classe de altura da raiz (0–11). */
  r: number;
  /** Classes de altura do acorde (sem repetir). */
  pcs: number[];
  /** Classe de altura do baixo (acorde com barra), ou null. */
  baixo: number | null;
  baixoNome: string;
  /** Tabela de nomes em uso (sustenido ou bemol). */
  nomes: string[];
  /** Nomes das notas do acorde. */
  notas: string[];
}

/** Quando o texto não vira um acorde válido. */
export interface ErroDeAcorde {
  erro: string;
}

/** Uma forma de tocar o acorde no violão: 6 casas (−1 abafada, 0 solta). */
export interface FormaDeViolao {
  casas: number[];
  /** Pontuação interna de conforto (quanto menor, melhor). */
  nota: number;
}

/** Uma forma de tocar o acorde no piano. */
export interface VariacaoDePiano {
  nome: string;
  /** Notas (semitons a partir da raiz, podendo passar de 12 nas inversões). */
  notas: number[];
  /** Baixo na mão esquerda, quando há barra. */
  baixo?: number;
}

/** Uma nota a tocar: MIDI, atraso (segundos) e volume. */
export interface NotaParaTocar {
  midi: number;
  atraso: number;
  volume: number;
}

/** Diz se o resultado de lerAcorde é um erro. */
export function ehErroDeAcorde(valor: Acorde | ErroDeAcorde | null): valor is ErroDeAcorde {
  return !!valor && 'erro' in valor;
}
