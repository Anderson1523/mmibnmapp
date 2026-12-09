/**
 * LISTA DE MÚSICAS (regras puras)
 * Filtros por origem, tema, letra inicial e busca; contagens e etiquetas.
 * Portado de renderListaMusicas/listaMusicasHTML do index.html antigo.
 */
import type { MusicaDoCadastro } from './tipos';

export type OrigemDaMusica = 'todos' | 'culto' | 'telegram';

export interface FiltrosDaLista {
  origem: OrigemDaMusica;
  /** '' = todos os temas. */
  tema: string;
  /** 'TODAS' ou uma letra de A a Z. */
  letra: string;
  busca: string;
}

export const FILTROS_INICIAIS: FiltrosDaLista = { origem: 'todos', tema: '', letra: 'TODAS', busca: '' };

/** Quantas músicas aparecem de cada vez ("Ver mais" soma outra página). */
export const TAMANHO_DA_PAGINA = 30;

export const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** Texto sem acentos, minúsculo, só letras/números separados por espaço. */
export function normalizarTexto(texto: string | undefined): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Primeira letra do título (sem acento, maiúscula) ou '#'. */
export function letraInicial(titulo: string): string {
  return (normalizarTexto(titulo).charAt(0) || '#').toUpperCase();
}

function origemDe(musica: MusicaDoCadastro): 'culto' | 'telegram' {
  return musica.origem === 'telegram' ? 'telegram' : 'culto';
}

export function contarPorOrigem(musicas: MusicaDoCadastro[]): Record<OrigemDaMusica, number> {
  const contagem = { todos: musicas.length, culto: 0, telegram: 0 };
  musicas.forEach((m) => contagem[origemDe(m)]++);
  return contagem;
}

/** Temas distintos, em ordem alfabética. */
export function temasDe(musicas: MusicaDoCadastro[]): string[] {
  const temas = new Set(musicas.map((m) => String(m.tema || '').trim()).filter(Boolean));
  return [...temas].sort((a, b) => a.localeCompare(b, 'pt'));
}

/** Letras iniciais que têm pelo menos uma música. */
export function letrasComMusica(musicas: MusicaDoCadastro[]): Set<string> {
  return new Set(musicas.map((m) => letraInicial(m.titulo)));
}

/**
 * Aplica os filtros e ordena por título. A busca aceita várias palavras
 * (todas precisam aparecer) no título, artista ou começo da letra.
 */
export function filtrarMusicas(musicas: MusicaDoCadastro[], filtros: FiltrosDaLista): MusicaDoCadastro[] {
  const palavras = normalizarTexto(filtros.busca).split(/\s+/).filter(Boolean);
  return musicas
    .filter((m) => {
      if (filtros.origem !== 'todos' && origemDe(m) !== filtros.origem) return false;
      if (filtros.tema && String(m.tema || '').trim() !== filtros.tema) return false;
      if (filtros.letra !== 'TODAS' && letraInicial(m.titulo) !== filtros.letra) return false;
      const alvo = normalizarTexto(`${m.titulo} ${m.artista || ''} ${String(m.letra || '').slice(0, 4000)}`);
      return palavras.every((p) => alvo.includes(p));
    })
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt'));
}

/** O que a música já tem: "cifra · letra · áudio · youtube". */
export function etiquetasDe(musica: MusicaDoCadastro): string[] {
  const etiquetas: string[] = [];
  if (String(musica.cifra || '').replace(/<[^>]+>/g, '').trim()) etiquetas.push('cifra');
  if (String(musica.letra || '').trim()) etiquetas.push('letra');
  if (Array.isArray(musica.audios) && musica.audios.length) etiquetas.push('áudio');
  if (String(musica.youtube || '').trim()) etiquetas.push('youtube');
  return etiquetas;
}

/** Quantas músicas ainda não têm cifra (para o botão "Buscar cifras"). */
export function contarSemCifra(musicas: MusicaDoCadastro[]): number {
  return musicas.filter((m) => !String(m.cifra || '').replace(/<[^>]+>/g, '').trim()).length;
}
