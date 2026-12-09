/**
 * Qual música o leitor React deve mostrar. O app antigo (listas, playlist,
 * notificações, ao vivo) chama window.abrirMusica → isto guarda a escolha e o
 * leitor React (rota 'musica') reage. Fica fora do React para a navegação do
 * app antigo não zerar a escolha.
 */
import type { AbaDaMusica } from '../dominio/tipos';

export interface MusicaAberta {
  id: string | null;
  aba: AbaDaMusica;
}

let atual: MusicaAberta = { id: null, aba: 'cifra' };
const ouvintes = new Set<(m: MusicaAberta) => void>();

export function abrirMusicaReact(id: string, aba?: AbaDaMusica): void {
  atual = { id, aba: aba || 'cifra' };
  ouvintes.forEach((avisar) => avisar(atual));
}

export function musicaAbertaAtual(): MusicaAberta {
  return atual;
}

export function ouvirMusicaAberta(avisar: (m: MusicaAberta) => void): () => void {
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
  };
}
