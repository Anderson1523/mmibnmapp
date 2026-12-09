/**
 * ESCALA INTELIGENTE (regras puras, para o ADM principal)
 * - funções sem ninguém nos próximos 4 cultos;
 * - quem está escalado 3+ semanas seguidas (cansaço);
 * - quem mais serviu (cultos que já passaram).
 * Portado de extras.js (analisaEscala/cardEscalaInteligente).
 */
import type { Escala } from './tipos';

const DIA_EM_MS = 864e5;
const MESES: Record<string, number> = {
  jan: 0, feb: 1, fev: 1, mar: 2, apr: 3, abr: 3, may: 4, mai: 4, jun: 5, jul: 6,
  aug: 7, ago: 7, sep: 8, set: 8, oct: 9, out: 9, nov: 10, dec: 11, dez: 11,
};

/** Aceita 2026-11-08, 08/11/2026, 08/11, 8-Nov (sem ano = ano de `agora`). */
export function lerDataSimples(texto: unknown, agora: Date): Date | null {
  const t = String(texto || '').trim();
  if (!t) return null;
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if (m) {
    let a = m[3] ? +m[3] : agora.getFullYear();
    if (a < 100) a += 2000;
    return new Date(a, +m[2] - 1, +m[1]);
  }
  m = t.match(/^(\d{1,2})[-\s]([A-Za-zç]{3})/);
  if (m) {
    const mes = MESES[m[2].toLowerCase()];
    if (mes != null) return new Date(agora.getFullYear(), mes, +m[1]);
  }
  return null;
}

/** Nomes de uma célula (regra da análise, um pouco diferente da tela). */
function nomes(valor: unknown): string[] {
  return String(valor || '')
    .split(/[/,;&+]|\s+e\s+/i)
    .map((s) => s.trim())
    .filter((s) => s && !/^[-–—x.]+$/i.test(s) && !/^(a definir|ninguem|ninguém)$/i.test(s));
}

export interface FuncaoVazia {
  data: Date;
  evento: string;
  funcao: string;
}

export interface Contagem {
  nome: string;
  quantidade: number;
}

export interface AnaliseDaEscala {
  vazias: FuncaoVazia[];
  semanasSeguidas: Contagem[];
  quemMaisServiu: Contagem[];
}

export function analisarEscala(escala: Escala, agora = new Date()): AnaliseDaEscala | null {
  if (!escala.colunas.length) return null;
  const colData = escala.colunas.find((c) => /data/i.test(c));
  const colEvento = escala.colunas.find((c) => /evento|culto/i.test(c));
  const colDia = escala.colunas.find((c) => /^dia/i.test(c));
  const funcoes = escala.colunas.filter((c) => c !== colData && c !== colEvento && c !== colDia);
  const hoje = new Date(agora);
  hoje.setHours(0, 0, 0, 0);

  const linhas = escala.linhas
    .map((l) => ({ l, d: lerDataSimples(colData ? l.celulas[colData] : '', agora) }))
    .filter((x): x is { l: (typeof escala.linhas)[number]; d: Date } => !!x.d);

  const vazias: FuncaoVazia[] = [];
  linhas
    .filter((x) => x.d >= hoje)
    .slice(0, 4)
    .forEach((x) =>
      funcoes.forEach((funcao) => {
        if (!nomes(x.l.celulas[funcao]).length)
          vazias.push({ data: x.d, evento: colEvento ? x.l.celulas[colEvento] || '' : '', funcao });
      }),
    );

  // Semanas seguidas (últimas 8 semanas para cá).
  const recentes = linhas.filter((x) => x.d >= new Date(hoje.getTime() - 56 * DIA_EM_MS)).sort((a, b) => +a.d - +b.d);
  const porSemana: { semana: number; nomes: Set<string> }[] = [];
  recentes.forEach((x) => {
    const semana = Math.floor(x.d.getTime() / (7 * DIA_EM_MS));
    let s = porSemana.find((y) => y.semana === semana);
    if (!s) porSemana.push((s = { semana, nomes: new Set() }));
    funcoes.forEach((f) => nomes(x.l.celulas[f]).forEach((n) => s!.nomes.add(n)));
  });
  const seguidaAtual: Record<string, number> = {};
  const maior: Record<string, number> = {};
  porSemana
    .sort((a, b) => a.semana - b.semana)
    .forEach((s, i) => {
      const anterior = i ? porSemana[i - 1] : null;
      const continua = !!anterior && s.semana - anterior.semana === 1;
      s.nomes.forEach((n) => {
        seguidaAtual[n] = continua && anterior!.nomes.has(n) ? (seguidaAtual[n] || 1) + 1 : 1;
        maior[n] = Math.max(maior[n] || 0, seguidaAtual[n]);
      });
    });
  const semanasSeguidas = Object.keys(maior)
    .filter((n) => maior[n] >= 3)
    .map((nome) => ({ nome, quantidade: maior[nome] }))
    .sort((a, b) => b.quantidade - a.quantidade);

  const conta: Record<string, number> = {};
  linhas
    .filter((x) => x.d < hoje)
    .forEach((x) => funcoes.forEach((f) => nomes(x.l.celulas[f]).forEach((n) => (conta[n] = (conta[n] || 0) + 1))));
  const quemMaisServiu = Object.keys(conta)
    .map((nome) => ({ nome, quantidade: conta[nome] }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, 10);

  return { vazias, semanasSeguidas, quemMaisServiu };
}
