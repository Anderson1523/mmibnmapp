/** TIPOS DA ESCALA DO MINISTÉRIO. */

/** Uma linha da planilha da escala (um culto). */
export interface LinhaDaEscala {
  /** Início/fim da semana (ISO), quando a importação conseguiu descobrir. */
  periodoInicio?: string;
  periodoFim?: string;
  /** Valor de cada coluna (nome da coluna → texto da célula). */
  celulas: Record<string, string>;
}

/** A escala como foi importada da planilha. */
export interface Escala {
  colunas: string[];
  linhas: LinhaDaEscala[];
}

export type FiltroDaEscala = 'proximas' | 'todas' | 'minhas';
export type ModoDaEscala = 'cartoes' | 'tabela';

export interface PreferenciasDaEscala {
  filtro: FiltroDaEscala;
  modo: ModoDaEscala;
}

/** Um nome escalado numa função; `souEu` = é o usuário que está vendo. */
export interface PessoaEscalada {
  nome: string;
  souEu: boolean;
}

export interface FuncaoNoCulto {
  /** Nome da função (coluna), já formatado (ex.: 'Vocal'). */
  funcao: string;
  pessoas: PessoaEscalada[];
}

/** Um culto pronto para mostrar (cartão ou linha da tabela). */
export interface CultoDaEscala {
  /** Posição da linha na planilha. */
  indice: number;
  data: Date | null;
  /** Texto original da coluna Data (quando não deu para entender a data). */
  dataTexto: string;
  evento: string;
  diaDaSemana: string;
  funcoes: FuncaoNoCulto[];
  /** É o culto desta semana? */
  vigente: boolean;
  /** Já passou (e não é o desta semana)? */
  passado: boolean;
  /** O usuário aparece em alguma função? */
  souEscalado: boolean;
}

export type StatusDePresenca = 'confirmado' | 'ausente';

export interface Presenca {
  status: StatusDePresenca;
  obs?: string;
}
