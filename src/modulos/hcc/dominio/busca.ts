/**
 * BUSCA na lista do HCC — por número, por título ou pela letra.
 * Espelha o hccListaHTML do app antigo.
 */
import type { HinoHcc } from './tipos';

/** Tira acentos e caixa para comparar sem diferença de acento/maiúscula. */
export function normalizar(texto: string): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export interface ResultadoDaBusca {
  /** Achados no número ou no título. */
  titulo: HinoHcc[];
  /** Achados só na letra (texto). */
  letra: HinoHcc[];
}

export function buscar(lista: HinoHcc[], consulta: string): ResultadoDaBusca {
  const q = normalizar(consulta);
  const qn = consulta.trim();
  if (!q) return { titulo: lista, letra: [] };
  const ehNumero = /^\d+$/.test(qn);
  const titulo = lista.filter((h) => (ehNumero ? String(h.n).startsWith(qn) : normalizar(h.titulo).includes(q)));
  const letra = ehNumero
    ? []
    : lista.filter((h) => h.texto && !titulo.includes(h) && normalizar(h.texto).includes(q));
  return { titulo, letra };
}

/** A primeira linha "de verdade" do texto (pula rótulos e linhas de acordes). */
export function primeiraLinha(texto: string, ehLinhaDeAcordes: (l: string) => boolean): string {
  const l = String(texto || '')
    .split('\n')
    .find((linha) => linha.trim() && !/^\s*\[[^\]]+\]\s*$/.test(linha) && !ehLinhaDeAcordes(linha));
  return l ? l.trim() : '';
}
