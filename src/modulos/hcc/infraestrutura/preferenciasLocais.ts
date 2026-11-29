/**
 * PREFERÊNCIAS LOCAIS DO HCC (ficam só neste aparelho).
 * Mesmas chaves do app antigo: favoritos e tamanho da letra.
 */
const CHAVE_FAVORITOS = 'ibnm_hcc_fav';
const CHAVE_TAMANHO = 'ibnm_hcc_fs';

export function lerFavoritos(): Set<number> {
  try {
    const bruto = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || '[]') as unknown;
    return new Set(Array.isArray(bruto) ? bruto.map(Number) : []);
  } catch {
    return new Set();
  }
}

export function salvarFavoritos(favoritos: Set<number>): void {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify([...favoritos]));
  } catch {
    /* sem armazenamento: ignora */
  }
}

export function lerTamanhoDaLetra(): number {
  try {
    return Number(localStorage.getItem(CHAVE_TAMANHO)) || 20;
  } catch {
    return 20;
  }
}

export function salvarTamanhoDaLetra(tamanho: number): void {
  try {
    localStorage.setItem(CHAVE_TAMANHO, String(Math.min(34, Math.max(14, tamanho))));
  } catch {
    /* sem armazenamento: ignora */
  }
}
