/** Casos de uso do HCC: o que a tela pode pedir, sem saber de onde vem. */
import type { HinoHcc } from '../dominio/tipos';
import type { AcoesExternasDoHcc, FonteDeHinosDoHcc } from './portas';

export interface CasosDeUsoDoHcc {
  carregarHinos(): Promise<HinoHcc[]>;
  abrirPartitura(numero: number): void;
  abrirEstatisticas(titulo: string): void;
}

export function criarCasosDeUsoDoHcc(
  fonte: FonteDeHinosDoHcc,
  acoes: AcoesExternasDoHcc,
): CasosDeUsoDoHcc {
  return {
    carregarHinos: () => fonte.carregar(),
    abrirPartitura: (numero) => acoes.abrirPartitura(numero),
    abrirEstatisticas: (titulo) => acoes.abrirEstatisticas(titulo),
  };
}
