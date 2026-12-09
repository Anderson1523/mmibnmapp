/**
 * ESCALA (regras puras)
 * Transforma a planilha em cultos prontos para mostrar, descobre onde o
 * usuário está escalado e aplica os filtros Próximas / Todas / Minhas.
 * Portado de escala.js (cartoes/tabela/nomes/aparar) e do index.html
 * (nomeNaCelula, colsDoUsuarioNaLinha).
 */
import {
  acharColunas,
  colunasDeFuncao,
  datasDasLinhas,
  DIAS_DA_SEMANA,
  indiceDaSemana,
  inicioDoDia,
  semAcento,
} from './datas';
import type { CultoDaEscala, Escala, FiltroDaEscala, LinhaDaEscala } from './tipos';

const temValor = (v: unknown) => String(v == null ? '' : v).trim() !== '';
const nomeGenerico = (c: string) => /^(col\s*\d+|__empty(_\d+)?|coluna\s*\d+)?$/i.test(String(c || '').trim());

/** Esconde as colunas vazias do fim (e as sem nome e sem dado). */
export function apararColunas(escala: Escala): Escala {
  const { colunas, linhas } = escala;
  if (!colunas.length) return escala;
  let ultima = -1;
  colunas.forEach((c, j) => {
    if (linhas.some((l) => temValor((l.celulas || {})[c]))) ultima = j;
  });
  if (ultima < 0) return escala;
  const ficam = colunas.filter(
    (c, j) => j <= ultima && (linhas.some((l) => temValor((l.celulas || {})[c])) || !nomeGenerico(c)),
  );
  return ficam.length === colunas.length ? escala : { ...escala, colunas: ficam };
}

/** Célula sem ninguém: "x", "-", "a definir", "?"… */
const VAZIO = /^(x+|-+|—|–|\.+|n\/?a|nenhum|ninguem|sem|a definir|definir|\?+)$/i;

/** Separa os nomes de uma célula ("Ana / Beto e Caio" → 3 nomes). */
export function nomesDaCelula(valor: unknown): string[] {
  const texto = String(valor || '').trim();
  if (!texto || VAZIO.test(semAcento(texto))) return [];
  return texto
    .split(/\s*[/,;+&|]\s*|\s+e\s+|\n/)
    .map((x) => x.trim())
    .filter((x) => x && !VAZIO.test(semAcento(x)));
}

/** "CULTO DA NOITE" → "Culto da Noite". */
export function formatarTitulo(texto: unknown): string {
  const t = String(texto || '')
    .trim()
    .toLowerCase();
  return t.replace(/(^|\s|\/)(\S+)/g, (_, antes: string, palavra: string) =>
    antes && /^(da|do|das|dos|de|e|em|na|no)$/.test(palavra)
      ? antes + palavra
      : antes + palavra.charAt(0).toUpperCase() + palavra.slice(1),
  );
}

function normalizar(texto: unknown): string {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * O nome do usuário aparece na célula? Vale o nome completo contido ou o
 * primeiro nome como palavra inteira ("Ana" não casa com "Mariana").
 */
export function nomeNaCelula(valor: unknown, nomeDoUsuario: string | undefined): boolean {
  if (!valor) return false;
  const completo = normalizar(nomeDoUsuario).trim();
  if (!completo) return false;
  const texto = normalizar(valor);
  if (texto.includes(completo)) return true;
  const primeiro = completo.split(' ')[0];
  return texto.split(/[^a-z0-9]+/).filter(Boolean).includes(primeiro);
}

/** Colunas da linha em que o usuário aparece (qualquer coluna). */
export function colunasDoUsuarioNaLinha(escala: Escala, linha: LinhaDaEscala, nomeDoUsuario: string | undefined): string[] {
  return escala.colunas.filter((c) => nomeNaCelula(linha.celulas[c], nomeDoUsuario));
}

/** Onde o usuário está escalado no culto desta semana ('' = não está). */
export function funcoesDoUsuarioNaSemana(escala: Escala, nomeDoUsuario: string | undefined, agora = new Date()): string {
  const i = indiceDaSemana(escala, agora);
  if (i < 0) return '';
  return colunasDoUsuarioNaLinha(escala, escala.linhas[i], nomeDoUsuario).join(', ');
}

/**
 * Monta todos os cultos (na ordem da planilha). `formatarNome` deixa o nome
 * bonito (ex.: "ANA PAULA" → "Ana Paula"); por padrão não muda nada.
 */
export function montarCultos(
  escala: Escala,
  nomeDoUsuario: string | undefined,
  agora = new Date(),
  formatarNome: (nome: string) => string = (n) => n,
): CultoDaEscala[] {
  const C = acharColunas(escala.colunas);
  const funcoes = colunasDeFuncao(escala.colunas);
  const datas = datasDasLinhas(escala, agora);
  const vigente = indiceDaSemana(escala, agora);
  const hoje = inicioDoDia(agora);

  return escala.linhas.map((linha, indice) => {
    const celula = (i: number) => (i >= 0 ? linha.celulas[escala.colunas[i]] || '' : '');
    const data = datas[indice];
    const funcoesDoCulto = funcoes.map((k) => ({
      funcao: formatarTitulo(escala.colunas[k]),
      pessoas: nomesDaCelula(celula(k)).map((nome) => ({
        nome: formatarNome(nome),
        souEu: nomeNaCelula(nome, nomeDoUsuario),
      })),
    }));
    return {
      indice,
      data,
      dataTexto: celula(C.data),
      evento: formatarTitulo(celula(C.evento)) || 'Culto',
      diaDaSemana: formatarTitulo(C.dia >= 0 ? celula(C.dia) : data ? DIAS_DA_SEMANA[data.getDay()] : ''),
      funcoes: funcoesDoCulto,
      vigente: indice === vigente,
      passado: !!data && data < hoje && indice !== vigente,
      souEscalado: funcoesDoCulto.some((f) => f.pessoas.some((p) => p.souEu)),
    };
  });
}

/**
 * Próximas: a partir do culto desta semana (ou da próxima data).
 * Minhas: só os cultos em que o usuário aparece. Todas: tudo.
 */
export function filtrarCultos(cultos: CultoDaEscala[], filtro: FiltroDaEscala, agora = new Date()): CultoDaEscala[] {
  if (filtro === 'minhas') return cultos.filter((c) => c.souEscalado);
  if (filtro === 'proximas') {
    const hoje = inicioDoDia(agora);
    let corte = cultos.findIndex((c) => c.vigente);
    if (corte < 0) corte = cultos.findIndex((c) => c.data && c.data >= hoje);
    return corte >= 0 ? cultos.slice(corte) : cultos.filter((c) => !c.data || c.data >= hoje);
  }
  return cultos;
}

const isoDoDia = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Funções do usuário no primeiro culto entre `inicioISO` e `fimISO`
 * (ex.: "Vocal, Piano"); '' = não está escalado nesse período.
 * Portado de escaladoNoPeriodo (culto.js), usado pelo SETLIST.
 */
export function funcoesDoUsuarioNoPeriodo(
  escala: Escala,
  nomeDoUsuario: string | undefined,
  inicioISO: string,
  fimISO: string,
  agora = new Date(),
): string {
  const datas = datasDasLinhas(escala, agora);
  for (let i = 0; i < escala.linhas.length; i++) {
    const data = datas[i];
    if (!data) continue;
    const iso = isoDoDia(data);
    if (iso < inicioISO || iso > fimISO) continue;
    const colunas = colunasDoUsuarioNaLinha(escala, escala.linhas[i], nomeDoUsuario);
    if (colunas.length)
      return colunas.map((c) => c.toLowerCase().replace(/(^|\s)(\S)/g, (_, a: string, b: string) => a + b.toUpperCase())).join(', ');
  }
  return '';
}
