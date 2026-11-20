/**
 * TIPOS DO SETOR FINANCEIRO
 * Descrevem o formato dos dados. Os nomes dos campos (ex.: anexo_url)
 * são os mesmos das colunas no banco (Supabase), por isso alguns estão
 * em "snake_case".
 */

export type TipoDeLancamento = 'entrada' | 'saida';

/** Uma linha da tabela "financeiro": uma entrada ou saída de dinheiro. */
export interface Lancamento {
  id: string;
  tipo: TipoDeLancamento;
  descricao: string;
  valor: number;
  /** Data no formato "AAAA-MM-DD". */
  data: string;
  anexo_url?: string | null;
  anexo_drive?: string | null;
  criado_por?: string | null;
  criado_por_nome?: string | null;
  created_at?: string;
}

/** Dados que a pessoa preenche ao criar ou editar um lançamento. */
export interface DadosDoLancamento {
  tipo: TipoDeLancamento;
  descricao: string;
  valor: number;
  data: string;
  anexo_url: string;
  anexo_drive: string;
}

export type SituacaoDaDoacao = 'pendente' | 'confirmada' | 'rejeitada';

/** Uma linha da tabela "doacoes". */
export interface Doacao {
  id: string;
  user_id: string;
  nome?: string | null;
  valor: number;
  status: SituacaoDaDoacao;
  criado_em: string;
  comprovante_url?: string | null;
  pix_code?: string | null;
  lancamento_id?: string | null;
  confirmado_por_nome?: string | null;
}

/** Configuração da doação, guardada em config → "financeiro_cfg". */
export interface ConfiguracaoDaDoacao {
  /** Exatamente o que o ADM colou: chave PIX ou código copia-e-cola. */
  pix: string;
  /** WhatsApp que recebe os comprovantes. */
  wpp: string;
  /** Nome de quem recebe. */
  nome: string;
  cidade: string;
  /** Se `pix` for um código copia-e-cola, ele é repetido aqui. */
  pix_copia: string;
  /** Endereço da foto do QR Code enviada pelo ADM. */
  qr_img: string;
}

/** Totais de dinheiro que aparecem no cartão do saldo. */
export interface Saldos {
  entradasDoMes: number;
  saidasDoMes: number;
  saldoDoMes: number;
  saldoTotal: number;
}

/** Resumo que o banco calcula para quem não pode ver as entradas uma a uma. */
export interface ResumoDoMes {
  entradas: number;
  saidas: number;
  total: number;
}

/** Um mês do gráfico de barras. */
export interface MesDoGrafico {
  rotulo: string;
  entradas: number;
  saidas: number;
}
