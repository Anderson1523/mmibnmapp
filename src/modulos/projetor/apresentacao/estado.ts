/**
 * Estado do projetor fora da árvore do app: as funções window.projetar…
 * abrem/fecham a projeção, e o Controlador (React) escuta estas mudanças.
 */
import type { Slide } from '../dominio/slides';

/** Um slide já "achatado", com o título do item a que pertence. */
export interface SlidePlano extends Slide {
  titulo: string;
}

/** Um item a projetar: o título e seus slides. */
export interface GrupoParaProjetar {
  titulo: string;
  slides: Slide[];
}

let slides: SlidePlano[] | null = null;
const ouvintes = new Set<() => void>();

/** Abre a projeção com um ou mais itens (em sequência). Vazio = não abre. */
export function abrirProjecao(grupos: GrupoParaProjetar[]): void {
  const plano: SlidePlano[] = [];
  grupos.forEach((g) => g.slides.forEach((s) => plano.push({ ...s, titulo: g.titulo })));
  slides = plano.length ? plano : null;
  emitir();
}

export function fecharProjecao(): void {
  if (slides !== null) {
    slides = null;
    emitir();
  }
}

export function lerSlides(): SlidePlano[] | null {
  return slides;
}

export function projecaoAberta(): boolean {
  return slides !== null;
}

export function assinar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function emitir(): void {
  ouvintes.forEach((o) => o());
}
