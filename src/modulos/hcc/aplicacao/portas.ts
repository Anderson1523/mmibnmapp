/**
 * PORTAS do HCC — contratos que a infraestrutura cumpre (o "D" do SOLID).
 * A tela só conhece estas interfaces, nunca o app antigo direto.
 */
import type { HinoHcc } from '../dominio/tipos';

/** De onde vêm os hinos do HCC (hoje, da nuvem via app antigo). */
export interface FonteDeHinosDoHcc {
  carregar(): Promise<HinoHcc[]>;
}

/** Ações que ainda moram no app antigo (partitura em PDF, estatísticas). */
export interface AcoesExternasDoHcc {
  abrirPartitura(numero: number): void;
  abrirEstatisticas(titulo: string): void;
}
