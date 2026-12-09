/**
 * DATAS DA ESCALA (regras puras)
 * A planilha traz datas em vários formatos ("07/06", "7-Jun", "7 de junho",
 * "2026-06-07"), quase sempre sem o ano. Aqui descobrimos a data real de
 * cada culto e qual é o "culto desta semana".
 * Portado de escala.js (lerData, datasDasLinhas, indiceVigente) e do
 * linhaVigenteIdx do index.html (reserva pelo período da linha).
 * `agora` é parâmetro para os testes poderem fixar o dia.
 */
import type { Escala } from './tipos';

const DIA_EM_MS = 864e5;

const MESES: Record<string, number> = {
  jan: 0, fev: 1, feb: 1, mar: 2, abr: 3, apr: 3, mai: 4, may: 4, jun: 5, jul: 6,
  ago: 7, aug: 7, set: 8, sep: 8, out: 9, oct: 9, nov: 10, dez: 11, dec: 11,
};
export const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const DIAS_DA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/** Sem acentos, minúsculo, sem espaços nas pontas. */
export function semAcento(texto: unknown): string {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

/** Dia, mês (0–11) e ano (null quando a planilha não diz). */
interface DataLida {
  d: number;
  m: number;
  a: number | null;
}

function anoCompleto(texto: string | undefined): number | null {
  if (!texto) return null;
  const n = +texto;
  return n < 100 ? 2000 + n : n;
}

/** Entende "7 de junho", "7-Jun", "07/06", "07/06/26", "2026-06-07". */
export function lerData(texto: unknown): DataLida | null {
  const t = semAcento(texto);
  if (!t) return null;
  // ISO primeiro. (No escala.js antigo vinha por último, e "2026-06-07" virava
  // 26/06/2007 porque a regra dd-mm-aa casava com o meio da data.)
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return { d: +m[3], m: +m[2] - 1, a: +m[1] };
  m = t.match(/(\d{1,2})\s*(?:de\s+|[-/. ])\s*([a-z]{3})[a-z]*\.?(?:\s*(?:de\s+|[-/. ])\s*(\d{2,4}))?/);
  if (m && m[2] in MESES) return { d: +m[1], m: MESES[m[2]], a: anoCompleto(m[3]) };
  m = t.match(/(\d{1,2})[/\-.](\d{1,2})(?:[/\-.](\d{2,4}))?/);
  if (m) {
    let d = +m[1];
    let mes = +m[2];
    if (mes > 12 && d <= 12) [d, mes] = [mes, d];
    if (mes < 1 || mes > 12 || d < 1 || d > 31) return null;
    return { d, m: mes - 1, a: anoCompleto(m[3]) };
  }
  return null;
}

export interface ColunasEspeciais {
  /** Índice da coluna de data (0 se não achar). */
  data: number;
  /** Índices das colunas de dia da semana e evento (-1 se não houver). */
  dia: number;
  evento: number;
}

export function acharColunas(colunas: string[]): ColunasEspeciais {
  const indice = (re: RegExp) => colunas.findIndex((c) => re.test(semAcento(c)));
  let data = indice(/^data\b|^dt$|^dia\s*\/|^date/);
  if (data < 0) data = 0;
  return {
    data,
    dia: indice(/^dia$|^dia da semana|^semana$|^weekday/),
    evento: indice(/evento|culto|programa|ocasiao/),
  };
}

/** Colunas que são funções (tudo menos data, dia e evento). */
export function colunasDeFuncao(colunas: string[]): number[] {
  const C = acharColunas(colunas);
  return colunas.map((_, i) => i).filter((i) => i !== C.data && i !== C.dia && i !== C.evento);
}

/**
 * A data real de cada linha. A coluna Data vem primeiro; o ano, quando falta,
 * é deduzido em sequência (aceita a virada de ano) e perto de `agora`.
 */
export function datasDasLinhas(escala: Escala, agora: Date = new Date()): (Date | null)[] {
  const coluna = escala.colunas[acharColunas(escala.colunas).data];
  let ano = agora.getFullYear();
  let ultima: Date | null = null;

  const brutas = escala.linhas.map((linha) => {
    const lida = lerData((linha.celulas || {})[coluna]);
    const periodo = linha.periodoInicio ? new Date(linha.periodoInicio) : null;
    const periodoValido = !!periodo && !isNaN(periodo.getTime());
    if (lida) {
      if (lida.a == null && periodoValido) {
        let a = periodo!.getFullYear();
        if (lida.m - periodo!.getMonth() > 6) a--;
        else if (periodo!.getMonth() - lida.m > 6) a++;
        lida.a = a;
      }
      return lida;
    }
    if (periodoValido) return { d: periodo!.getDate(), m: periodo!.getMonth(), a: periodo!.getFullYear() };
    return null;
  });

  // Ano inicial: o que deixa a escala mais perto de hoje.
  const primeira = brutas.find(Boolean);
  if (primeira && primeira.a == null) {
    if (primeira.m - agora.getMonth() > 6) ano--;
    else if (agora.getMonth() - primeira.m > 6) ano++;
  }

  return brutas.map((b) => {
    if (!b) return null;
    let a = b.a != null ? b.a : ano;
    if (b.a == null && ultima && b.m < ultima.getMonth() - 6) a = ultima.getFullYear() + 1;
    else if (b.a == null && ultima) a = Math.max(a, ultima.getFullYear());
    const data = new Date(a, b.m, b.d, 12);
    ultima = data;
    ano = a;
    return data;
  });
}

export function inicioDoDia(data: Date): Date {
  const x = new Date(data);
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Segunda-feira (00:00) da semana de `data`. */
export function segundaFeira(data: Date): Date {
  const x = inicioDoDia(data);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

/** Segunda-feira da semana, como o app antigo guarda (00:01). */
function segundaDaSemanaAntiga(data: Date | string): Date {
  const d = new Date(data);
  const dia = d.getDay();
  d.setDate(d.getDate() + (dia === 0 ? -6 : 1 - dia));
  d.setHours(0, 1, 0, 0);
  return d;
}

/** Reserva do app antigo: acha a semana pelo período gravado na linha. */
function indicePeloPeriodo(escala: Escala, agora: Date): number {
  const segunda = segundaDaSemanaAntiga(agora);
  for (let i = 0; i < escala.linhas.length; i++) {
    const l = escala.linhas[i];
    if (!l.periodoInicio) continue;
    const inicio = new Date(l.periodoInicio);
    const fim = l.periodoFim ? new Date(l.periodoFim) : new Date(inicio.getTime() + 6 * DIA_EM_MS);
    if (agora >= inicio && agora <= new Date(fim.getTime() + DIA_EM_MS)) return i;
  }
  for (let i = 0; i < escala.linhas.length; i++) {
    const l = escala.linhas[i];
    if (l.periodoInicio && segundaDaSemanaAntiga(l.periodoInicio).getTime() === segunda.getTime()) return i;
  }
  return -1;
}

/**
 * Linha do "culto desta semana": a que cai entre segunda e domingo; senão a
 * próxima data (até 14 dias); senão a do período gravado. -1 = nenhuma.
 */
export function indiceDaSemana(escala: Escala, agora: Date = new Date()): number {
  if (!escala.linhas.length) return -1;
  const datas = datasDasLinhas(escala, agora);
  const inicio = segundaFeira(agora);
  const fim = new Date(inicio);
  fim.setDate(inicio.getDate() + 7);
  let i = datas.findIndex((d) => d && d >= inicio && d < fim);
  if (i < 0) {
    const hoje = inicioDoDia(agora);
    i = datas.findIndex((d) => d && d >= hoje);
    if (i >= 0 && datas[i]!.getTime() - hoje.getTime() > 14 * DIA_EM_MS) i = -1;
  }
  return i >= 0 ? i : indicePeloPeriodo(escala, agora);
}
