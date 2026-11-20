/** Ícone e cor de cada tipo de material (só aparência). */
import type { TipoDeMaterial } from '../dominio/tipos';

export const INFO_DO_TIPO: Record<TipoDeMaterial, { icone: string; rotulo: string; cor: string }> = {
  youtube: { icone: '▶', rotulo: 'Vídeo (YouTube)', cor: '#c0392b' },
  pdf: { icone: '📄', rotulo: 'PDF', cor: '#b8860b' },
  link: { icone: '🔗', rotulo: 'Link', cor: '#1f7a5a' },
  video: { icone: '🎬', rotulo: 'Vídeo', cor: '#6c3fb5' },
  audio: { icone: '🎧', rotulo: 'Áudio', cor: '#1d6fa5' },
};
