/**
 * RENDERIZAÇÃO DA CIFRA DA MÚSICA DO CADASTRO
 * Portado do app antigo (realcaCifra / pintaHtmlCifra / limparCifraHtml /
 * renderCifraView). A cifra pode vir como texto puro ou HTML salvo pelo
 * editor do ADM. Em ambos os casos: linha só de acordes vira `.ch` e
 * `[acorde]` no meio do texto vira `.cf-ac`. Não transpõe (a música do
 * cadastro não tem motor de acordes como os hinários).
 *
 * As funções de HTML usam o DOM (document) para limpar com segurança — o
 * mesmo que o app antigo fazia; nos testes rodam no jsdom.
 */

function escapar(texto: string): string {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ehTokenDeAcorde = (k: string): boolean =>
  /^[A-G][#b]?(m|maj|min|sus|dim|aug|add)?[0-9]{0,2}(\/[A-G][#b]?)?$/.test(k);

const ehLinhaDeAcordes = (linha: string): boolean =>
  /^\s*([A-G][#b]?(m|maj|min|sus|dim|aug|add)?[0-9]?(\/[A-G][#b]?)?\s*)+$/.test(linha) && !!linha.trim();

const pintarColchetes = (linha: string): string =>
  linha.replace(/\[([^\]\s]{1,14})\]/g, (bruto, k) =>
    ehTokenDeAcorde(k) ? '<span class="cf-ac">[' + k + ']</span>' : bruto,
  );

/** Cifra em texto puro → HTML com acordes realçados. */
export function realcarCifraTexto(texto: string): string {
  return escapar(texto)
    .split('\n')
    .map((l) => (ehLinhaDeAcordes(l) ? '<span class="ch">' + l + '</span>' : pintarColchetes(l)))
    .join('\n');
}

/** Remove tags/atributos perigosos da cifra em HTML, mantendo só formatação. */
export function limparCifraHtml(html: string): string {
  const caixa = document.createElement('div');
  caixa.innerHTML = html || '';
  const permitidas: Record<string, number> = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, SPAN: 1, FONT: 1, DIV: 1, BR: 1, P: 1 };
  (function limpar(no: Node) {
    [...no.childNodes].forEach((n) => {
      if (n.nodeType === 1) {
        const el = n as HTMLElement;
        if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') {
          el.remove();
          return;
        }
        if (!permitidas[el.tagName]) {
          while (el.firstChild) no.insertBefore(el.firstChild, el);
          el.remove();
          return;
        }
        [...el.attributes].forEach((a) => {
          const nome = a.name.toLowerCase();
          if (el.tagName === 'FONT') {
            if (nome === 'color') {
              el.removeAttribute('color');
              return;
            }
            if (nome === 'size' || nome === 'face') return;
          }
          if (nome === 'class') {
            if (!/^(cf-ac|cf-lb|ch)$/.test((a.value || '').trim())) el.removeAttribute('class');
            return;
          }
          if (nome === 'style') {
            const s = a.value || '';
            let manter = '';
            const pegar = (re: RegExp): string => {
              const achou = s.match(re);
              return achou ? achou[1].trim().replace(/["'`\\]/g, '') : '';
            };
            const ff = pegar(/font-family\s*:\s*([^;]+)/i);
            if (ff) manter += 'font-family:' + ff + ';';
            const fs = pegar(/font-size\s*:\s*([^;]+)/i);
            if (fs) manter += 'font-size:' + fs + ';';
            const fw = pegar(/font-weight\s*:\s*([^;]+)/i);
            if (fw) manter += 'font-weight:' + fw + ';';
            const fsy = pegar(/font-style\s*:\s*([^;]+)/i);
            if (fsy) manter += 'font-style:' + fsy + ';';
            const td = pegar(/text-decoration[a-z-]*\s*:\s*([^;]+)/i);
            if (td) manter += 'text-decoration:' + td + ';';
            el.removeAttribute('style');
            if (manter) el.setAttribute('style', manter);
            return;
          }
          el.removeAttribute(a.name);
        });
        limpar(el);
      } else if (n.nodeType !== 3) {
        n.remove();
      }
    });
  })(caixa);
  return caixa.innerHTML;
}

/** Aplica o realce de acordes numa cifra já em HTML (limpa). */
export function pintarCifraHtml(html: string): string {
  const caixa = document.createElement('div');
  caixa.innerHTML = html || '';
  [...caixa.querySelectorAll('div,p')].forEach((bloco) => {
    if (bloco.querySelector('div,p')) return;
    const tx = bloco.textContent || '';
    if (ehLinhaDeAcordes(tx) && !bloco.querySelector('.ch')) bloco.innerHTML = '<span class="ch">' + bloco.innerHTML + '</span>';
  });
  const andarilho = document.createTreeWalker(caixa, NodeFilter.SHOW_TEXT, null);
  const textos: Node[] = [];
  while (andarilho.nextNode()) textos.push(andarilho.currentNode);
  textos.forEach((n) => {
    const pai = (n as ChildNode).parentElement;
    if (!pai) return;
    if (pai.closest('.ch') || pai.closest('.cf-ac')) return;
    const valor = n.nodeValue || '';
    if (!/\[[^\]\s]{1,14}\]/.test(valor)) return;
    const tmp = document.createElement('span');
    tmp.innerHTML = valor.replace(/\[([^\]\s]{1,14})\]/g, (bruto, k) =>
      ehTokenDeAcorde(k) ? '<span class="cf-ac">[' + k + ']</span>' : bruto,
    );
    while (tmp.firstChild) n.parentNode?.insertBefore(tmp.firstChild, n);
    n.parentNode?.removeChild(n);
  });
  return caixa.innerHTML;
}

/** Decide entre HTML (limpa + pinta) e texto puro (realça). */
export function renderizarCifra(cifra?: string): string {
  if (!cifra) return '';
  if (/<[a-z!/][\s\S]*>/i.test(cifra)) return pintarCifraHtml(limparCifraHtml(cifra));
  return realcarCifraTexto(cifra);
}
