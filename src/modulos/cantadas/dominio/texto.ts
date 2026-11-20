/**
 * LEITURA E ARRUMAÇÃO DE TEXTO (datas, títulos, culto/evento)
 * Tudo em funções puras. É a parte mais delicada: interpreta datas
 * escritas de vários jeitos e deduz o culto/evento a partir do texto.
 */
import type { RegistroCantado } from './tipos';

export const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

const PALAVRAS_MINUSCULAS = /^(da|de|do|das|dos|e|em|na|no)$/i;

/** Tira acentos e deixa minúsculo (para comparar e buscar). */
export function semAcento(texto: unknown): string {
  return String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Coloca em Maiúsculas de Título (mantendo "da/de/do" minúsculos). */
export function titulo(texto: unknown): string {
  return String(texto ?? '')
    .trim()
    .toLowerCase()
    .replace(/(^|[\s(\/-])(\S+)/g, (_todo, antes, palavra) => antes + (antes && PALAVRAS_MINUSCULAS.test(palavra) ? palavra : palavra.charAt(0).toUpperCase() + palavra.slice(1)))
    .replace(/\bEbd\b/, 'EBD')
    .replace(/\bHca\b/, 'HCA');
}

/** Tira o número do começo do título ("560 - Música" → "Música"). */
export function tituloLimpo(texto: unknown): string {
  return String(texto ?? '').replace(/^\s*\d+\s*[-–.:]\s*/, '').trim();
}

/** Entende a data de um registro (pega a última data, se houver várias). */
export function lerData(registro: RegistroCantado): Date | null {
  const encontradas = String(registro.d || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/g) || [];
  const ultima = encontradas[encontradas.length - 1];
  if (!ultima) return null;
  const partes = ultima.split('/');
  let ano = partes[2] ? Number(partes[2]) : new Date().getFullYear();
  if (ano < 100) ano += 2000;
  const data = new Date(ano, Number(partes[1]) - 1, Number(partes[0]), 12);
  return Number.isNaN(data.getTime()) ? null : data;
}

/** "20/11/2026" ou "Sem data". */
export function formatarData(data: Date | null): string {
  return data ? `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}` : 'Sem data';
}

/** "2026-11" (para agrupar por mês). */
export function chaveDoMes(data: Date | null): string {
  return data ? `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}` : '';
}

/** "2026-11" → "Novembro/2026". */
export function nomeDoMes(chave: string): string {
  if (!chave) return '';
  const [ano, mes] = chave.split('-');
  return `${MESES[Number(mes) - 1]}/${ano}`;
}

/** Primeira letra do título (para o filtro A–Z); vira "#" se não for letra. */
export function letraInicial(registro: RegistroCantado): string {
  const inicial = semAcento(tituloLimpo(registro.m)).replace(/^[^a-z0-9]+/, '').charAt(0).toUpperCase();
  return /[A-Z]/.test(inicial) ? inicial : '#';
}

/** Nome do artista arrumado ("x", "-" ou vazio viram "Não informado"). */
export function artistaDe(registro: RegistroCantado): string {
  const nome = String(registro.a || '').trim();
  return !nome || /^x+$/i.test(nome) || /^-+$/.test(nome) ? 'Não informado' : nome;
}

/** Separa o texto do evento em [antes, dentro-dos-parênteses]. */
function separarEvento(evento: unknown): [string, string] {
  const texto = String(evento || '').replace(/\n/g, ' ').trim();
  const comParenteses = texto.match(/^(.*?)\s*\((.+)\)\s*$/);
  return comParenteses ? [comParenteses[1].trim(), comParenteses[2].trim()] : [texto, ''];
}

const ehCulto = (texto: string) => /culto|ebd|escola b/i.test(texto);

/** Deduz o nome do culto a partir do texto do evento. */
export function cultoDe(registro: RegistroCantado): string {
  const [a, b] = separarEvento(registro.e);
  if (!a && !b) return 'Não informado';
  if (ehCulto(a)) return titulo(a);
  if (ehCulto(b)) return titulo(b);
  return titulo(a);
}

/** Deduz o nome do evento (ou "Culto regular"). */
export function eventoDe(registro: RegistroCantado): string {
  const [a, b] = separarEvento(registro.e);
  if (!a && !b) return 'Não informado';
  if (ehCulto(a)) {
    if (b) return titulo(b);
    if (/^ebd$|escola b/i.test(a)) return 'Culto regular';
    const resto = a.replace(/culto\s*(d[aeo]s?\s*)?/i, '').trim();
    return /^(noite|manh[aã]|tarde|doutrina|ora[cç][aã]o)$/i.test(resto) || !resto ? 'Culto regular' : titulo(resto);
  }
  return b && !ehCulto(b) ? `${titulo(a)} (${b})` : titulo(a);
}

/** Dia da semana arrumado. */
export function diaDe(registro: RegistroCantado): string {
  return titulo(String(registro.di || '').replace(/\n/g, ' '));
}
