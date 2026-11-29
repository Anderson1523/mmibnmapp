/**
 * MOTOR DE CIFRA EM TEXTO LIVRE (acorde em cima da letra)
 * --------------------------------------------------------
 * O HCC guarda a cifra como TEXTO: linhas de acordes alternadas com linhas de
 * letra (e rótulos como [Coro], [1], Intro:). Este arquivo é o porte fiel do
 * motor do app antigo (public/legado/melhorias.js) que reconhece e transpõe
 * essas linhas — mexendo só nos acordes, nunca na letra.
 *
 * As funções têm o MESMO comportamento das antigas (__ehLinhaDeAcordes,
 * __transpTexto, __ehLinhaCifra), validadas por comparação cruzada.
 */

/* ------- tabelas de notas (iguais às do app antigo) ------- */
const SUSTENIDO = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BEMOL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const INDICE: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, 'E#': 5, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11, 'B#': 0,
};

/* acorde: raiz + complemento (m, 7M, sus4, add9, º, +, b5…) + baixos/extensões depois da barra */
const ACORDE = /^\(?([A-G](?:#|b)?)((?:m|M|maj|min|dim|aug|sus|add|º|°|ø|Δ|o(?=\d|$|\/|\()|\+|-|\d|\(|\)|#|b|,)*)((?:\/(?:[A-G](?:#|b)?|\d+(?:[#b+\-]|\(\d+\))?|\(\d+\)))*)\)?$/;

const RE_INTRO = /^(\s*intro(?:du[cç][aã]o)?\s*[:\-–]\s*)(.*)$/i;

const TONS_BEMOL = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);

function nota(n: string, st: number, bemol: boolean): string {
  const i = INDICE[n];
  return i === undefined ? n : (bemol ? BEMOL : SUSTENIDO)[(i + st + 120) % 12];
}

/** É um token de acorde válido (G, D7, Am, C/E, A7(9)…)? */
export function ehAcorde(token: string): boolean {
  return ACORDE.test(token);
}

/** Transpõe um token de acorde em `st` meios-tons (raiz e baixo). */
export function transporAcorde(token: string, st: number, bemol: boolean): string {
  const m = token.match(ACORDE);
  if (!m) return token;
  const pre = token.startsWith('(') ? '(' : '';
  const pos = token.endsWith(')') && token.startsWith('(') ? ')' : '';
  const baixos = (m[3] || '').replace(/\/([A-G](?:#|b)?)/g, (_x, n: string) => '/' + nota(n, st, bemol));
  return pre + nota(m[1], st, bemol) + m[2] + baixos + pos;
}

/** A linha é só de acordes (aceita rótulos [Intro], (2x), |, -, x2)? */
export function ehLinhaCifra(linha: string): boolean {
  const toks = String(linha).trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return false;
  let ac = 0;
  for (const t of toks) {
    if (ehAcorde(t)) { ac++; continue; }
    if (/^\[[^\]]*\]$/.test(t) || /^(\(?\d*x\d*\)?|[|/.\-()]+)$/i.test(t)) continue;
    return false;
  }
  return ac > 0;
}

/** A linha é de acordes, inclusive "Intro: G D" (igual ao __ehLinhaDeAcordes). */
export function ehLinhaDeAcordes(linha: string): boolean {
  return (
    ehLinhaCifra(linha) ||
    (RE_INTRO.test(linha) &&
      linha.replace(RE_INTRO, '$2').trim().split(/\s+/).some((x) => ehAcorde(x.replace(/[(),]/g, ''))))
  );
}

function usaBemol(texto: string): boolean {
  const b = (texto.match(/\b[A-G]b/g) || []).length;
  const s = (texto.match(/\b[A-G]#/g) || []).length;
  return b > s;
}

function primeiroAcorde(texto: string): RegExpMatchArray | null {
  for (const l of String(texto).split('\n')) {
    const t = l.trim().split(/\s+/).filter(Boolean);
    if (t.length && t.every((x) => ehAcorde(x) || /^[|/.\-x()]+$/.test(x))) {
      const c = t.find(ehAcorde);
      if (c) return c.match(ACORDE);
    }
  }
  const b = String(texto).match(/\[([^\]\s]+)\]/);
  return b ? b[1].match(ACORDE) : null;
}

/** Decide se o tom de destino prefere bemóis (ex.: F, Bb, Eb…). */
export function bemolNoDestino(texto: string, st: number): boolean {
  const m = primeiroAcorde(texto);
  if (!m) return usaBemol(texto);
  const menor = /^m(?!aj)/.test(m[2]) ? 'm' : '';
  const alvo = nota(m[1], st, true) + menor;
  return TONS_BEMOL.has(alvo);
}

/** Transpõe só as linhas de acordes de um texto (e os acordes entre [ ]). */
export function transporTexto(txt: string, st: number, bemol: boolean): string {
  return txt.split('\n').map((linha) => {
    let l = linha.replace(/\[([^\]\s]+)\]/g, (_m, c: string) => '[' + transporAcorde(c, st, bemol) + ']');
    const pi = l.match(/^(\s*intro(?:du[cç][aã]o)?\s*[:\-–]\s*)(.*)$/i);
    if (pi) {
      return pi[1] + pi[2].replace(/\S+/g, (t) => {
        if (ehAcorde(t)) return transporAcorde(t, st, bemol);
        const k = t.replace(/[(),]/g, '');
        return ehAcorde(k) ? t.replace(k, transporAcorde(k, st, bemol)) : t;
      });
    }
    if (ehLinhaCifra(l)) {
      /* mantém cada acorde na mesma coluna (alinhado com a sílaba de baixo) */
      let out = '';
      let col = 0;
      l.replace(/(\s*)(\S+)/g, (m, esp: string, tok: string) => {
        const ini = col + esp.length;
        const novo = ehAcorde(tok) ? transporAcorde(tok, st, bemol) : tok;
        const pad = Math.max(out.length ? 1 : 0, ini - out.length);
        out += ' '.repeat(pad) + novo;
        col = ini + tok.length;
        return m;
      });
      return out;
    }
    return l;
  }).join('\n');
}

/**
 * Transpõe o texto de um hino do HCC em `st` meios-tons, escolhendo sozinho
 * entre sustenidos e bemóis. Equivale ao window.__transpTexto do app antigo.
 */
export function transporTextoDoHino(texto: string, st: number): string {
  if (!st) return texto;
  const comIntro = 'Intro: ' + texto;
  return transporTexto(comIntro, st, bemolNoDestino(comIntro, st)).replace(/^Intro: /, '');
}

/** Os acordes que aparecem no texto, na ordem (para o painel "Acordes desta música"). */
export function acordesDoTexto(txt: string): string[] {
  const out: string[] = [];
  String(txt || '').split('\n').forEach((l) => {
    const lin = l.replace(/^\s*intro(du[cç][aã]o)?\s*:?/i, '').trim();
    if (lin) {
      const toks = lin.split(/\s+/);
      const ehLinha = toks.every((t) => /^[[(]?[A-G][#b]?[^\s]*[\])]?$/.test(t) || /^[-|x0-9()]+$/i.test(t));
      if (ehLinha) toks.forEach((t) => { const c = t.replace(/[[\]()]/g, ''); if (/^[A-G]/.test(c)) out.push(c); });
    }
    (l.match(/\[([A-G][^\]\s]*)\]/g) || []).forEach((b) => out.push(b.slice(1, -1)));
  });
  return out;
}

/* ------------------- partição para desenhar em React ------------------- */

/** Um pedaço de uma linha de acordes: espaço/texto comum ou um acorde clicável. */
export interface PedacoDeAcorde {
  tipo: 'texto' | 'acorde';
  valor: string;
  /** Para um acorde: o que vem antes (ex.: "(") e depois (ex.: ")") do nome. */
  antes?: string;
  depois?: string;
}

/** Uma linha do texto já classificada, pronta para desenhar. */
export type LinhaDaCifra =
  | { tipo: 'secao'; valor: string }
  | { tipo: 'acordes'; rotulo: string; pedacos: PedacoDeAcorde[] }
  | { tipo: 'letra'; valor: string };

/** Reparte uma linha de acordes em pedaços (porte de htmlLinhaAcordes). */
function pedacosDaLinhaDeAcordes(linha: string): { rotulo: string; pedacos: PedacoDeAcorde[] } {
  const pi = linha.match(RE_INTRO);
  let rotulo = '';
  let resto = linha;
  if (pi) { rotulo = pi[1]; resto = pi[2]; }
  const pedacos: PedacoDeAcorde[] = [];
  resto.replace(/(\S+)|(\s+)/g, (m, tok: string | undefined, esp: string | undefined) => {
    if (esp) { pedacos.push({ tipo: 'texto', valor: esp }); return m; }
    const mm = tok!.match(/^([([]*)(.*?)([)\],]*)$/)!;
    let pe = mm[1];
    let k = mm[2];
    let po = mm[3];
    while ((k.match(/\(/g) || []).length > (k.match(/\)/g) || []).length && po[0] === ')') { k += ')'; po = po.slice(1); }
    if (ehAcorde(k)) pedacos.push({ tipo: 'acorde', valor: k, antes: pe, depois: po });
    else pedacos.push({ tipo: 'texto', valor: tok! });
    return m;
  });
  return { rotulo, pedacos };
}

/**
 * Classifica cada linha do texto (seção / acordes / letra) para desenhar em
 * React. Equivale ao htmlTextoCifra do app antigo, mas devolve dados em vez
 * de HTML. Se `mostrarCifras` for falso, as linhas de acordes somem (modo letra).
 */
export function analisarCifra(texto: string, mostrarCifras = true): LinhaDaCifra[] {
  let linhas = String(texto).split('\n');
  if (!mostrarCifras) linhas = linhas.filter((l) => !ehLinhaDeAcordes(l));
  return linhas.map((l): LinhaDaCifra => {
    if (/^\s*\[[^\]]+\]\s*$/.test(l)) return { tipo: 'secao', valor: l.trim() };
    if (ehLinhaDeAcordes(l)) { const { rotulo, pedacos } = pedacosDaLinhaDeAcordes(l); return { tipo: 'acordes', rotulo, pedacos }; }
    return { tipo: 'letra', valor: l };
  });
}
