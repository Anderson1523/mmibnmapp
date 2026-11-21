/** Preferências do Cantor guardadas no aparelho (localStorage). */
import { normalizarPreferencias, type PreferenciasDoCantor } from '../dominio/preferencias';
import type { RepositorioDePreferencias } from '../aplicacao/portas';

const CHAVE = 'ibnm_cc_prefs';

export const preferenciasLocais: RepositorioDePreferencias = {
  ler() {
    try {
      return normalizarPreferencias(JSON.parse(localStorage.getItem(CHAVE) || '{}'));
    } catch {
      return normalizarPreferencias(null);
    }
  },
  salvar(preferencias: PreferenciasDoCantor) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(preferencias));
    } catch {
      /* armazenamento indisponível: ignora */
    }
  },
};
