/** Preferências de leitura guardadas no aparelho (localStorage). */
import { normalizarPreferencias, type PreferenciasDoCantor } from '../dominio/preferencias';
import type { RepositorioDePreferencias } from '../aplicacao/portas';

export function criarPreferenciasLocais(chave: string): RepositorioDePreferencias {
  return {
    ler() {
      try {
        return normalizarPreferencias(JSON.parse(localStorage.getItem(chave) || '{}'));
      } catch {
        return normalizarPreferencias(null);
      }
    },
    salvar(preferencias: PreferenciasDoCantor) {
      try {
        localStorage.setItem(chave, JSON.stringify(preferencias));
      } catch {
        /* armazenamento indisponível: ignora */
      }
    },
  };
}
