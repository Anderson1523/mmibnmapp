/**
 * BUSCA DE HINOS (por número, título ou letra)
 * Funções puras: montam um índice a partir dos hinos e procuram nele.
 */
import type { Hino } from './tipos';

/** Tira acentos e pontuação, deixa minúsculo (para comparar). */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tira os acordes (colchetes) de uma linha, deixando só a letra. */
export function semColchetes(linha: string): string {
  return linha.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
}

/** Junta as sílabas separadas por hífen ("fortale- za" → "fortaleza"). */
export function letraLimpa(linha: string): string {
  return semColchetes(linha)
    .replace(/(\S)\s*-\s+(?=\S)/g, '$1')
    .replace(/(\S)\s+-\s*(?=\S)/g, '$1')
    .replace(/-(?=[\s,.;:!?]|$)/g, '');
}

/** Uma entrada do índice: o hino com título e letra já normalizados. */
export interface EntradaDoIndice {
  hino: Hino;
  titulo: string;
  letra: string;
}

/**
 * Monta o índice de busca. `obterLinha` permite usar a linha editada no
 * lugar da original (as edições do ADM); por padrão usa a linha do hino.
 */
export function construirIndice(hinos: Hino[], obterLinha?: (hino: Hino, parte: number, linha: number) => string): EntradaDoIndice[] {
  const pegar = obterLinha ?? ((hino, pi, li) => hino.partes[pi].linhas[li]);
  return hinos.map((hino) => ({
    hino,
    titulo: normalizar(hino.titulo),
    letra: normalizar(
      hino.partes
        .map((parte, pi) => parte.linhas.map((_, li) => {
          const texto = semColchetes(pegar(hino, pi, li));
          return `${texto} ${letraLimpa(texto)}`;
        }).join(' '))
        .join(' '),
    ),
  }));
}

export interface ResultadoDaBusca {
  /** Hinos achados pelo número ou pelo título. */
  titulo: Hino[];
  /** Hinos achados só pela letra (não repetem os de cima). */
  letra: Hino[];
}

/** Procura no índice. Número puro busca por número; senão por título e letra. */
export function buscar(indice: EntradaDoIndice[], hinos: Hino[], consulta: string): ResultadoDaBusca {
  const q = normalizar(consulta);
  if (!q) return { titulo: hinos, letra: [] };

  if (/^\d+$/.test(q)) {
    const numero = Number(q);
    const achados = hinos.filter((h) => String(h.n).startsWith(String(numero)));
    achados.sort((a, b) => (a.n === numero ? -1 : b.n === numero ? 1 : a.n - b.n));
    return { titulo: achados, letra: [] };
  }

  const termos = q.split(' ');
  const porTitulo = indice.filter((x) => termos.every((t) => x.titulo.includes(t))).map((x) => x.hino);
  const jaAchados = new Set(porTitulo);
  const porLetra = indice
    .filter((x) => !jaAchados.has(x.hino) && termos.every((t) => x.letra.includes(t)))
    .map((x) => x.hino);
  return { titulo: porTitulo, letra: porLetra };
}
