/** Tipos que só existem na tela do inventário. */
import type { Equipamento } from '../dominio/tipos';

/** Qual janela está aberta agora (no máximo uma por vez). */
export type JanelaAberta =
  | { tipo: 'nenhuma' }
  | { tipo: 'detalhe'; equipamento: Equipamento }
  | { tipo: 'formulario'; equipamento: Equipamento | null };
