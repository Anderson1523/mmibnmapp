/**
 * TIPOS DO INVENTÁRIO
 * Os nomes dos campos (ex.: foto_url, data_aquisicao) são os mesmos das
 * colunas no banco (Supabase).
 */

/** Um equipamento do ministério (linha da tabela "inventario"). */
export interface Equipamento {
  id: string;
  nome: string;
  categoria?: string | null;
  tipo?: string | null;
  marca?: string | null;
  modelo?: string | null;
  quantidade?: number | null;
  cor?: string | null;
  serie?: string | null;
  patrimonio?: string | null;
  estado?: string | null;
  local?: string | null;
  valor?: number | null;
  data_aquisicao?: string | null;
  garantia_ate?: string | null;
  obs?: string | null;
  foto_url?: string | null;
  foto_drive?: string | null;
  criado_por_nome?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Dados que a pessoa preenche ao cadastrar ou editar um equipamento. */
export interface DadosDoEquipamento {
  nome: string;
  categoria: string;
  tipo: string | null;
  estado: string;
  marca: string;
  modelo: string;
  quantidade: number | null;
  cor: string;
  serie: string;
  patrimonio: string;
  local: string;
  valor: number | null;
  data_aquisicao: string | null;
  garantia_ate: string | null;
  obs: string;
  foto_url?: string;
  foto_drive?: string;
}

/** Uma linha do histórico de alterações (tabela "inventario_log"). */
export interface MovimentacaoDoLog {
  id: string;
  acao: string;
  item_nome?: string | null;
  autor?: string | null;
  quando: string;
}

/**
 * Categorias, tipos e estados que o ADM criou além dos que já vêm no app.
 * Guardado nas configurações, na chave "inventario_listas".
 */
export interface ListasPersonalizadas {
  novas_categorias?: Record<string, string[]>;
  novos_tipos?: Record<string, string[]>;
  novos_estados?: string[];
}

/** Os filtros da tela (busca + categoria + estado). */
export interface FiltrosDoInventario {
  busca: string;
  categoria: string;
  estado: string;
}
