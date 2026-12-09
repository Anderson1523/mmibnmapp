/** Zoom do texto da cifra/letra (A− / A+ / resetar). Mesma faixa do app antigo. */
export const ZOOM_MIN = 0.7;
export const ZOOM_MAX = 2.8;
export const ZOOM_PASSO = 0.12;

export function limitarZoom(escala: number): number {
  if (!Number.isFinite(escala)) return 1;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, escala));
}

/** Próxima escala: direção −1 diminui, +1 aumenta, 0 reseta para 1. */
export function proximoZoom(atual: number, direcao: number): number {
  if (direcao === 0) return 1;
  return limitarZoom(atual + direcao * ZOOM_PASSO);
}
