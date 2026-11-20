/**
 * REGRAS DE UM MATERIAL
 * Descobrir o tipo pela URL, validar, ordenar e agrupar por seção.
 * Funções puras.
 */
import type { Material, TipoDeMaterial } from './tipos';

/** Descobre o tipo olhando o endereço (YouTube, PDF/Drive ou link comum). */
export function detectarTipoPelaUrl(url: string | null | undefined): TipoDeMaterial {
  const texto = String(url || '');
  if (/(?:youtu\.be\/|youtube\.com\/|music\.youtube\.com\/)/i.test(texto)) return 'youtube';
  if (/\.pdf(\?|$)/i.test(texto) || /drive\.google\.com\/file\//i.test(texto)) return 'pdf';
  return 'link';
}

/** Descobre o tipo de um arquivo que vai ser enviado ao Drive. */
export function tipoDoArquivo(arquivo: { type?: string; name?: string }): TipoDeMaterial {
  const tipo = (arquivo.type || '').toLowerCase();
  const nome = (arquivo.name || '').toLowerCase();
  if (tipo.startsWith('video/') || /\.(mp4|mov|m4v|webm|avi|mkv|3gp)$/.test(nome)) return 'video';
  if (tipo.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|opus|flac|amr)$/.test(nome)) return 'audio';
  if (tipo === 'application/pdf' || /\.pdf$/.test(nome)) return 'pdf';
  return 'link';
}

export function urlEhValida(url: string | null | undefined): boolean {
  return /^https?:\/\/[^\s]+\.[^\s]+/i.test(String(url || '').trim());
}

/** O endereço parece um vídeo do YouTube reconhecível? */
export function pareceYoutube(url: string | null | undefined): boolean {
  return /(?:youtu\.be\/[-\w]{6,}|[?&]v=[-\w]{6,}|youtube\.com\/(?:embed|shorts|live)\/[-\w]{6,})/i.test(String(url || ''));
}

/** Id do arquivo no Google Drive (para tocar/ver dentro do app). */
export function idDoDrive(url: string | null | undefined): string {
  const encontrado = String(url || '').match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([-\w]{20,})/);
  return encontrado ? encontrado[1] : '';
}

/** Endereço que mostra o arquivo do Drive dentro do app (preview). */
export function urlDePreviewDoDrive(id: string): string {
  return `https://drive.google.com/file/d/${id}/preview`;
}

/** Tira a extensão e arruma o nome do arquivo para virar título. */
export function tituloAPartirDoArquivo(nomeDoArquivo: string): string {
  return String(nomeDoArquivo || '').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
}

/** Ordena por "ordem" e, em empate, pela data de criação. */
export function ordenarMateriais(materiais: Material[]): Material[] {
  return [...materiais].sort((a, b) => (a.ordem - b.ordem) || ((a.created_at || '') < (b.created_at || '') ? -1 : 1));
}

export function materiaisDaSecao(materiais: Material[], secao: string): Material[] {
  return ordenarMateriais(materiais.filter((material) => material.secao === secao));
}

/** O material pode ser aberto dentro do app (player/preview)? */
export function podeTocarNoApp(material: Material): boolean {
  return material.tipo === 'video' || material.tipo === 'audio' || (material.tipo === 'pdf' && !!idDoDrive(material.url));
}

/** Verifica os campos do formulário; devolve a mensagem de erro, ou vazio. */
export function validarMaterial(titulo: string, url: string, tipo: TipoDeMaterial): string {
  if (!titulo.trim()) return 'Informe o título.';
  if (!urlEhValida(url)) return 'Informe uma URL válida (começando com https://).';
  if (tipo === 'youtube' && !pareceYoutube(url)) return 'Endereço do YouTube não reconhecido. Use youtube.com/watch?v=… ou youtu.be/…';
  return '';
}

export const PASTA_DA_ACADEMIA_NO_DRIVE = 'MM IBNM - Academia';
