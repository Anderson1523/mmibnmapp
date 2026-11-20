/**
 * FORMATAÇÃO DE VALORES PARA MOSTRAR NA TELA
 * Funções puras: recebem um valor e devolvem um texto. Não acessam
 * banco, tela nem nada de fora — por isso são fáceis de testar.
 */

const NOMES_DOS_MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** 1234.5 → "R$ 1.234,50" */
export function formatarReais(valor: number | string | null | undefined): string {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** "2026-11-20" → "20/11" */
export function formatarDiaMes(data: string | null | undefined): string {
  if (!data) return '';
  const texto = String(data);
  return `${texto.slice(8, 10)}/${texto.slice(5, 7)}`;
}

/** "2026-11" → "11/2026" */
export function formatarMesAno(mes: string): string {
  return `${mes.slice(5, 7)}/${mes.slice(0, 4)}`;
}

/** "2026-11" → "novembro de 2026" */
export function formatarMesPorExtenso(mes: string): string {
  const data = new Date(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)) - 1, 1);
  return data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

/** "2026-11-20" → "20/11/2026" (ou o próprio texto, se não for data ISO). */
export function formatarDataCompleta(data: string | null | undefined): string {
  if (!data) return '';
  const texto = String(data);
  if (texto.length < 10) return texto;
  return `${texto.slice(8, 10)}/${texto.slice(5, 7)}/${texto.slice(0, 4)}`;
}

/** Data e hora no jeito brasileiro: "20/11/2026, 14:30:00" */
export function formatarDataHora(data: string | Date): string {
  return new Date(data).toLocaleString('pt-BR');
}

/** Nome curto do mês: 0 → "jan" */
export function nomeCurtoDoMes(indiceDoMes: number): string {
  return NOMES_DOS_MESES_CURTOS[indiceDoMes] ?? '';
}

/**
 * Data de hoje no horário do aparelho (Brasil), no formato "AAAA-MM-DD".
 * Não use new Date().toISOString(): depois das 21h ela já dá o dia seguinte.
 */
export function dataDeHoje(agora: Date = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Mês atual no formato "AAAA-MM". */
export function mesDeHoje(agora: Date = new Date()): string {
  return dataDeHoje(agora).slice(0, 7);
}
