/**
 * PREFERÊNCIAS DE LEITURA DO CANTOR (por aparelho)
 * cifras ligadas/desligadas, tamanho da letra, transposição por hino e
 * velocidade da rolagem. Funções puras para ajustar dentro dos limites.
 */

export interface PreferenciasDoCantor {
  /** Mostrar as cifras (acordes) ou só a letra. */
  cifras: boolean;
  /** Tamanho da letra em px (14 a 34). */
  fs: number;
  /** Transposição escolhida por hino (número do hino → meios-tons). */
  tr: Record<number, number>;
  /** Velocidade da rolagem automática (0,4× a 3×). */
  scrollSpeed: number;
}

export const PREFERENCIAS_PADRAO: PreferenciasDoCantor = { cifras: true, fs: 19, tr: {}, scrollSpeed: 1 };

const FS_MIN = 14;
const FS_MAX = 34;
const VEL_MIN = 0.4;
const VEL_MAX = 3;

export function limitarTamanho(fs: number): number {
  return Math.min(FS_MAX, Math.max(FS_MIN, fs));
}

export function limitarVelocidade(velocidade: number): number {
  return Math.min(VEL_MAX, Math.max(VEL_MIN, Math.round(velocidade * 10) / 10));
}

/** Junta o que está guardado com os padrões (tolerante a dados faltando). */
export function normalizarPreferencias(guardado: Partial<PreferenciasDoCantor> | null | undefined): PreferenciasDoCantor {
  return {
    cifras: guardado?.cifras ?? PREFERENCIAS_PADRAO.cifras,
    fs: limitarTamanho(guardado?.fs ?? PREFERENCIAS_PADRAO.fs),
    tr: guardado?.tr && typeof guardado.tr === 'object' ? { ...guardado.tr } : {},
    scrollSpeed: limitarVelocidade(guardado?.scrollSpeed ?? PREFERENCIAS_PADRAO.scrollSpeed),
  };
}
