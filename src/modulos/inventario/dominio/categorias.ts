/**
 * CATEGORIAS, TIPOS E ESTADOS DO INVENTÁRIO
 * O app já vem com uma lista básica. O ADM pode criar novos itens, que
 * ficam guardados em `ListasPersonalizadas`. Estas funções juntam os dois.
 * São funções puras: recebem o que está guardado e devolvem as listas prontas.
 */
import type { ListasPersonalizadas } from './tipos';

/** Valor especial do menu que significa "criar um novo". */
export const OPCAO_OUTROS = '__OUTROS__';

/** Categorias e tipos que já vêm no app. */
export const CATEGORIAS_PADRAO: Record<string, string[]> = {
  'Instrumentos Musicais': ['Corda', 'Teclas', 'Percussão/Bateria', 'Sopro'],
  'Áudio & Sonorização (P.A. e Monitoramento)': ['Microfones', 'Monitoramento', 'Processamento e Mistura', 'Amplificação'],
  'Cabos & Acessórios Elétricos': ['Cabos de Sinal', 'Energia', 'Suportes'],
  'Estrutura, Palco & Transporte': ['Proteção', 'Iluminação e Efeitos', 'Cenografia'],
  'Identidade, Merchandising & Conteúdo': ['Merch', 'Mídia'],
};

/** Estados de conservação que já vêm no app. */
export const ESTADOS_PADRAO = [
  'Novo (ou Lacrado)',
  'Excelente (ou Semi-novo)',
  'Bom',
  'Regular (ou Desgastado)',
  'Ruim (ou Danificado)',
];

const CORES_DOS_ESTADOS: Record<string, string> = {
  'Novo (ou Lacrado)': '#1c7a4e',
  'Excelente (ou Semi-novo)': '#2e8b57',
  Bom: '#356',
  'Regular (ou Desgastado)': '#b8860b',
  'Ruim (ou Danificado)': '#b33',
  Novo: '#1c7a4e',
  'Em reparo': '#b8860b',
  Inativo: '#999',
};

/** Cor do selo do estado (chip colorido com texto branco). */
export function corDoEstado(estado: string | null | undefined): string {
  return CORES_DOS_ESTADOS[String(estado || '')] || '#356';
}

/** A árvore completa de categorias → tipos (padrão + criadas pelo ADM). */
export function montarArvoreDeCategorias(listas: ListasPersonalizadas): Record<string, string[]> {
  const arvore: Record<string, string[]> = {};
  for (const categoria of Object.keys(CATEGORIAS_PADRAO)) {
    arvore[categoria] = CATEGORIAS_PADRAO[categoria].slice();
  }
  for (const categoria of Object.keys(listas.novas_categorias || {})) {
    if (!arvore[categoria]) arvore[categoria] = [];
  }
  for (const categoria of Object.keys(listas.novos_tipos || {})) {
    if (!arvore[categoria]) arvore[categoria] = [];
    for (const tipo of listas.novos_tipos![categoria] || []) {
      if (!arvore[categoria].includes(tipo)) arvore[categoria].push(tipo);
    }
  }
  return arvore;
}

export function listarCategorias(listas: ListasPersonalizadas): string[] {
  return Object.keys(montarArvoreDeCategorias(listas));
}

export function listarTiposDaCategoria(listas: ListasPersonalizadas, categoria: string): string[] {
  return montarArvoreDeCategorias(listas)[categoria] || [];
}

export function listarEstados(listas: ListasPersonalizadas): string[] {
  return ESTADOS_PADRAO.concat(listas.novos_estados || []);
}

/**
 * Se o equipamento usou uma categoria/tipo/estado novo, devolve as listas
 * atualizadas para guardar. Se nada é novo, devolve null (nada a salvar).
 */
export function listasComNovosItens(
  listas: ListasPersonalizadas,
  categoria: string,
  tipo: string | null,
  estado: string,
): ListasPersonalizadas | null {
  const novas: ListasPersonalizadas = {
    novas_categorias: { ...(listas.novas_categorias || {}) },
    novos_tipos: { ...(listas.novos_tipos || {}) },
    novos_estados: (listas.novos_estados || []).slice(),
  };
  let mudou = false;

  if (categoria && !CATEGORIAS_PADRAO[categoria] && !novas.novas_categorias![categoria]) {
    novas.novas_categorias![categoria] = [];
    mudou = true;
  }
  if (categoria && tipo && !(CATEGORIAS_PADRAO[categoria] || []).includes(tipo)) {
    if (!novas.novos_tipos![categoria]) novas.novos_tipos![categoria] = [];
    if (!novas.novos_tipos![categoria].includes(tipo)) {
      novas.novos_tipos![categoria].push(tipo);
      mudou = true;
    }
  }
  if (estado && !ESTADOS_PADRAO.includes(estado) && !novas.novos_estados!.includes(estado)) {
    novas.novos_estados!.push(estado);
    mudou = true;
  }
  return mudou ? novas : null;
}
