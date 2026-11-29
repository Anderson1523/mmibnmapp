/** Ajudantes de data do culto (ISO "AAAA-MM-DD"), fiéis ao app antigo. */

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

/** A data de hoje em ISO (AAAA-MM-DD), no fuso do aparelho. */
export function hoje(): string {
  const d = new Date();
  return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate());
}

/** Soma (ou subtrai) `dias` a uma data ISO; '' se a data for inválida. */
export function deslocarISO(iso: string, dias: number): string {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-').map(Number);
  if (p.length !== 3 || !p[0]) return '';
  const t = new Date(p[0], p[1] - 1, p[2] + dias);
  return t.getFullYear() + '-' + doisDigitos(t.getMonth() + 1) + '-' + doisDigitos(t.getDate());
}

/** "AAAA-MM-DD" → "DD/MM". */
export function dataBR(iso: string): string {
  const p = String(iso || '').slice(0, 10).split('-');
  return p.length === 3 ? p[2] + '/' + p[1] : '';
}

const DIAS = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];

/** Dia da semana por extenso de uma data ISO. */
export function diaDaSemana(iso: string): string {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-').map(Number);
  if (p.length !== 3 || !p[0]) return '';
  return DIAS[new Date(p[0], p[1] - 1, p[2]).getDay()];
}

/** Uma Data → ISO "AAAA-MM-DD". */
export function isoDeData(d: Date): string {
  return d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate());
}

/** ISO "AAAA-MM-DD" → Data (ou null se inválida). */
export function dataDeISO(iso: string): Date | null {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

/** A segunda-feira da semana de uma data (a "semana IBNM" vai de seg a dom). */
export function segundaDaData(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

/** A segunda-feira (ISO) da semana de um ISO; '' se a data for inválida. */
export function segundaDoISO(iso: string): string {
  const d = dataDeISO(iso);
  return d ? isoDeData(segundaDaData(d)) : '';
}

/** As segundas desta semana (W0) e da próxima (W1), em ISO. */
export function semanasAtualEProxima(): { W0: string; W1: string } {
  const W0d = segundaDaData(new Date());
  const W1d = new Date(W0d);
  W1d.setDate(W1d.getDate() + 7);
  return { W0: isoDeData(W0d), W1: isoDeData(W1d) };
}

/** Formata uma data para exibição "DD/MM" (igual ao fmtData do app antigo). */
export function formatarData(iso: string): string {
  if (!iso) return '';
  const s = String(iso);
  const d =
    s.length >= 10 && s.charAt(4) === '-' && s.charAt(7) === '-'
      ? new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10))
      : new Date(s);
  return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
}
