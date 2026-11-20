/** Tipos que só existem na tela (não são regras do negócio). */
import type { Doacao, Lancamento } from '../dominio/tipos';

export type AbaDoFinanceiro = 'lancamentos' | 'doacoesRecebidas' | 'minhasDoacoes';

/** Qual janela está aberta agora (no máximo uma por vez). */
export type JanelaAberta =
  | { tipo: 'nenhuma' }
  | { tipo: 'lancamento'; lancamento: Lancamento | null }
  | { tipo: 'doar' }
  | { tipo: 'verComprovante'; endereco: string }
  | { tipo: 'anexarComprovante'; doacao: Doacao }
  | { tipo: 'recibo'; doacao: Doacao };
