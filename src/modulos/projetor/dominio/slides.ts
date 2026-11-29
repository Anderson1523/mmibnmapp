/**
 * GERAÇÃO DE SLIDES PARA O PROJETOR (domínio puro)
 * Porta fiel de slidesHino/slidesHarpa/slidesMusica/limpaHino/ehLinhaAcordes
 * do app antigo (public/legado/culto.js). Só a letra é projetada: os acordes
 * e as marcas de sílaba são removidos.
 */

/** Um slide do projetor: uma tela com um pedaço da letra. */
export interface Slide {
  /** Slide de capa (número + título), em dourado. */
  capa?: boolean;
  /** Rótulo da estrofe ("1", "Coro"…), mostrado acima da letra. */
  rot?: string;
  /** O texto (uma ou mais linhas) a projetar. */
  txt: string;
}

/** Uma parte do hino já pronta para virar slides. */
export interface ParteDoHino {
  tipo: string;
  linhas: string[];
}

/** Uma linha é só de acordes (não entra na projeção da letra)? */
export function ehLinhaDeAcordes(linha: string): boolean {
  const pedacos = linha.trim().split(/\s+/).filter(Boolean);
  return (
    pedacos.length > 0 &&
    pedacos.every(
      (x) =>
        /^\(?[A-G](#|b)?[a-zA-Z0-9º°+#()\-]*(\/[A-G](#|b)?)?\)?$/.test(x) ||
        /^[|/.\-x]+$/.test(x),
    )
  );
}

const CLITICOS = /^(me|te|se|nos|vos|lhe|lhes|o|a|os|as|lo|la|los|las|no|na|nos|nas|mo|ma|to|ta|lho|lha)$/i;

/** Tira acordes, marcas [..] e junta sílabas separadas por hífen. */
export function limparLinhaDoHino(linha: string): string {
  let l = linha
    .replace(/\[[^\]]*\]/g, '')
    .replace(/(\S)\s*-\s+(?=\S)/g, '$1')
    .replace(/(\S)\s+-\s*(?=\S)/g, '$1');
  // junta "divi-nal" → "divinal", mas mantém "dá-nos", "vê-lo"
  l = l.replace(/([A-Za-zÀ-ÿ]+)-([A-Za-zÀ-ÿ]+)/g, (m, a, b) => (CLITICOS.test(b) ? m : a + b));
  return l
    .replace(/-(?=[\s,.;:!?]|$)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Slides de um hino do Cantor (cc): capa + cada estrofe, com o Coro repetido
 * depois de cada estrofe (a menos que a próxima parte já seja o Coro).
 * `obterLinha(pi, li)` permite aplicar a edição do ADM (igual ao getLine).
 */
export function gerarSlidesDeHino(
  numero: number,
  titulo: string,
  partes: ParteDoHino[],
  obterLinha: (pi: number, li: number) => string,
): Slide[] {
  const ps = partes.map((p, pi) => ({
    tipo: p.tipo,
    txt: p.linhas.map((_l, li) => limparLinhaDoHino(obterLinha(pi, li))).join('\n'),
  }));
  const coro = ps.find((p) => p.tipo === 'coro');
  const out: Slide[] = [{ capa: true, txt: numero + '\n' + titulo }];
  let k = 0;
  ps.forEach((p, i) => {
    if (p.tipo === 'coro') {
      out.push({ rot: 'Coro', txt: p.txt });
      return;
    }
    out.push({ rot: String(++k), txt: p.txt });
    const prox = ps[i + 1];
    if (coro && !(prox && prox.tipo === 'coro')) out.push({ rot: 'Coro', txt: coro.txt });
  });
  return out;
}

/** Slides de um hino da Harpa: capa + linhas em grupos de 6 (sem acordes). */
export function gerarSlidesDeHarpa(numero: number, titulo: string, partes: ParteDoHino[]): Slide[] {
  const out: Slide[] = [{ capa: true, txt: 'Hino ' + numero + '\n' + titulo }];
  (partes || []).forEach((p) => {
    const ls = (p.linhas || []).slice();
    for (let i = 0; i < ls.length; i += 6) out.push({ txt: ls.slice(i, i + 6).join('\n') });
  });
  if (out.length === 1) out.push({ txt: '(letra não encontrada)' });
  return out;
}

/**
 * Slides de uma música do cadastro. Usa a letra; se não houver, extrai do
 * texto da cifra (já sem as linhas de acordes e sem a introdução).
 */
export function gerarSlidesDeMusica(titulo: string, artista: string, letraOuTexto: string): Slide[] {
  const blocos = letraOuTexto
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((b) => b.split('\n').map((x) => x.trim()).filter(Boolean))
    .filter((b) => b.length);
  const out: Slide[] = [{ capa: true, txt: titulo + (artista ? '\n' + artista : '') }];
  blocos.forEach((b) => {
    const r = b[0].match(/^\[(.+)\]$/);
    if (r && b.length > 1) out.push({ rot: r[1], txt: b.slice(1).join('\n') });
    else for (let i = 0; i < b.length; i += 6) out.push({ txt: b.slice(i, i + 6).join('\n') });
  });
  if (out.length === 1) out.push({ txt: '(letra não cadastrada)' });
  return out;
}

/** Tira as linhas de acordes e a "introdução" do texto de uma cifra. */
export function letraDaCifra(texto: string): string {
  return texto
    .split('\n')
    .filter((l) => !ehLinhaDeAcordes(l) && !/^\s*intro(du[cç][aã]o)?\s*[:\-–]/i.test(l))
    .map((l) => l.replace(/\[[^\]]*\]/g, ''))
    .join('\n');
}
