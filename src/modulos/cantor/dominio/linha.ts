/**
 * LINHA COM ACORDES ALINHADOS ÀS SÍLABAS
 * ----------------------------------------------------------------
 * Converte uma linha "[G]Ó gra[D7]tos" num modelo (texto + acordes com
 * posição) e, a partir dele, monta as "palavras" com cada acorde em cima
 * da sílaba certa. Devolve DADOS (não HTML) — a tela desenha a partir daí.
 */
import { transporAcorde } from './acordes';

/** Um acorde e a posição (índice no texto) onde ele cai. */
export interface AcordeNaLinha {
  pos: number;
  c: string;
}

export interface ModeloDaLinha {
  /** O texto sem os colchetes. */
  texto: string;
  acordes: AcordeNaLinha[];
}

/** "[G]Ó gra[D7]tos" → { texto: "Ó gratos", acordes: [{pos:0,c:'G'}, {pos:5,c:'D7'}] } */
export function paraModelo(linha: string): ModeloDaLinha {
  let texto = '';
  const acordes: AcordeNaLinha[] = [];
  const regex = /\[([^\]]*)\]/g;
  let ultimo = 0;
  let achado: RegExpExecArray | null;
  while ((achado = regex.exec(linha))) {
    texto += linha.slice(ultimo, achado.index);
    acordes.push({ pos: texto.length, c: achado[1] });
    ultimo = achado.index + achado[0].length;
  }
  texto += linha.slice(ultimo);
  return { texto, acordes };
}

/** O caminho inverso: do modelo de volta para "[G]Ó gra[D7]tos". */
export function deModelo(modelo: ModeloDaLinha): string {
  const ordenados = modelo.acordes.slice().sort((a, b) => a.pos - b.pos);
  let saida = '';
  let ultimo = 0;
  for (const acorde of ordenados) {
    const pos = Math.min(Math.max(acorde.pos, 0), modelo.texto.length);
    saida += modelo.texto.slice(ultimo, pos) + `[${acorde.c}]`;
    ultimo = pos;
  }
  return saida + modelo.texto.slice(ultimo);
}

/** Um pedaço de palavra: a sílaba (texto) e o acorde que cai sobre ela. */
export interface PedacoDaLinha {
  /** Acorde já transposto, ou null quando é só texto. */
  acorde: string | null;
  texto: string;
  pos: number;
  /** Índice do acorde no modelo (para edição); −1 quando não é acorde. */
  ci: number;
}

/** Uma "palavra" é um grupo de pedaços que ficam juntos (sem espaço). */
export type PalavraDaLinha = PedacoDaLinha[];

/**
 * Alinha os acordes às sílabas, já transpostos. Mesmo algoritmo do app
 * antigo, devolvendo a estrutura de palavras/pedaços.
 */
export function alinharLinha(linha: string, passos: number, bemois: boolean): PalavraDaLinha[] {
  const modelo = paraModelo(linha);
  const texto = modelo.texto;

  // Pontos de corte: início, fim, cada acorde e as bordas de cada espaço.
  const cortes = new Set<number>([0, texto.length]);
  modelo.acordes.forEach((a) => cortes.add(a.pos));
  for (let i = 0; i < texto.length; i++) {
    if (/\s/.test(texto[i])) {
      cortes.add(i);
      cortes.add(i + 1);
    }
  }
  const pontos = [...cortes].sort((x, y) => x - y);

  // Acordes agrupados por posição.
  const porPosicao = new Map<number, number[]>();
  modelo.acordes.forEach((acorde, i) => {
    if (!porPosicao.has(acorde.pos)) porPosicao.set(acorde.pos, []);
    porPosicao.get(acorde.pos)!.push(i);
  });

  const palavras: PalavraDaLinha[] = [];
  let atual: PedacoDaLinha[] = [];
  const fechar = () => {
    if (atual.length) {
      palavras.push(atual);
      atual = [];
    }
  };

  for (let k = 0; k < pontos.length; k++) {
    const a = pontos[k];
    const b = k + 1 < pontos.length ? pontos[k + 1] : a;
    const trecho = texto.slice(a, b);
    const ehEspaco = !!trecho && /^\s+$/.test(trecho);
    const indices = porPosicao.get(a) || [];

    indices.forEach((ci, j) => {
      const acorde = transporAcorde(modelo.acordes[ci].c, passos, bemois);
      if (j === indices.length - 1 && trecho && !ehEspaco) {
        atual.push({ acorde, ci, texto: trecho, pos: a });
      } else {
        fechar();
        palavras.push([{ acorde, ci, texto: '', pos: a }]);
      }
    });
    if (!indices.length && trecho && !ehEspaco) atual.push({ acorde: null, ci: -1, texto: trecho, pos: a });
    if (ehEspaco) fechar();
  }
  fechar();
  return palavras;
}
