/**
 * Identidade de um item do setlist. O id tem um prefixo que diz de onde vem:
 *   cc:123  → Cantor Cristão nº 123
 *   hr:45   → Harpa Cristã nº 45
 *   hcc:9   → Hinário para o Culto Cristão nº 9
 *   (sem prefixo) → música do cadastro do app (DB.musicas)
 */
import type { InfoDoItem, LeituraDoCulto } from './tipos';

export function ehCantor(id: string): boolean {
  return String(id).indexOf('cc:') === 0;
}
export function ehHarpa(id: string): boolean {
  return String(id).indexOf('hr:') === 0;
}
export function ehHcc(id: string): boolean {
  return String(id).indexOf('hcc:') === 0;
}

/** O prefixo de culto do id (cc/hr/hcc) ou '' quando é música do cadastro. */
export function prefixoDoItem(id: string): 'cc' | 'hr' | 'hcc' | '' {
  if (ehCantor(id)) return 'cc';
  if (ehHarpa(id)) return 'hr';
  if (ehHcc(id)) return 'hcc';
  return '';
}

/** O número do hino no id (cc:214 → 214). NaN quando não é hino. */
export function numeroDoItem(id: string): number {
  const prefixo = prefixoDoItem(id);
  return prefixo ? Number(String(id).slice(prefixo.length + 1)) : NaN;
}

/** O item existe de fato (hino/música cadastrada)? */
export function itemExiste(id: string, leitura: LeituraDoCulto): boolean {
  id = String(id);
  if (ehCantor(id)) return !!leitura.hinoCantor(+id.slice(3));
  if (ehHarpa(id)) return !!leitura.hinoHarpa(+id.slice(3));
  if (ehHcc(id)) return true; // o HCC resolve qualquer número (texto ou só PDF)
  return !!leitura.musica(id);
}

/** Como mostrar o item (ícone, título, origem, tom). */
export function infoDoItem(id: string, leitura: LeituraDoCulto): InfoDoItem {
  id = String(id);
  if (ehCantor(id)) {
    const h = leitura.hinoCantor(+id.slice(3));
    return {
      hino: true,
      ic: '📖',
      t: h ? h.n + ' · ' + h.titulo : 'Hino ' + id.slice(3),
      s: 'Cantor Cristão' + (h && h.ritmo ? ' · ' + h.ritmo : ''),
      tom: h ? h.tom || '' : '',
    };
  }
  if (ehHarpa(id)) {
    const n = +id.slice(3);
    const h = leitura.hinoHarpa(n);
    return { hino: true, ic: '🎼', t: h ? h.n + ' · ' + h.titulo : 'Hino Harpa ' + n, s: 'Harpa Cristã', tom: (h && h.tom) || '' };
  }
  if (ehHcc(id)) {
    const n = +id.slice(4);
    const h = leitura.hinoHcc(n);
    return { hino: true, ic: '📕', t: h ? h.n + ' · ' + h.titulo : 'HCC ' + n, s: 'HCC', tom: (h && h.tom) || '' };
  }
  const m = leitura.musica(id) || ({} as { titulo?: string; artista?: string });
  return { hino: false, ic: '🎵', t: m.titulo || '(música removida)', s: m.artista || '', tom: '' };
}

/** As disponibilidades do item (letra, cifra, áudio, youtube) como rótulos. */
export function disponibilidadeDoItem(id: string, leitura: LeituraDoCulto): string[] {
  id = String(id);
  if (ehHarpa(id)) return ['cifra', 'partitura'];
  if (ehCantor(id)) return ['letra', 'cifra'];
  if (ehHcc(id)) {
    const h = leitura.hinoHcc(+id.slice(4));
    return h && h.texto ? ['cifra', 'letra'] : [];
  }
  const m = leitura.musica(id);
  if (!m) return [];
  const t: string[] = [];
  if (m.cifra) t.push('cifra');
  if (m.letra) t.push('letra');
  if (m.audios && m.audios.length) t.push('áudio');
  if (m.youtube) t.push('youtube');
  return t;
}
