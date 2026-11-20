/**
 * TIPOS DA ACADEMIA
 * Materiais de estudo (vídeos, PDFs, áudios, links) organizados em seções.
 * Os nomes dos campos são os mesmos das colunas da tabela "materiais".
 */

/** O que o material é. */
export type TipoDeMaterial = 'youtube' | 'pdf' | 'link' | 'video' | 'audio';

/** Um material de estudo (linha da tabela "materiais"). */
export interface Material {
  id: string;
  secao: string;
  tipo: TipoDeMaterial;
  titulo: string;
  descricao?: string | null;
  url: string;
  ordem: number;
  created_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Dados que o ADM preenche ao cadastrar ou editar um material. */
export interface DadosDoMaterial {
  tipo: TipoDeMaterial;
  titulo: string;
  descricao: string;
  url: string;
}

/** Uma seção da academia (ex.: "Bateria", "Teoria musical"). */
export interface Secao {
  id: string;
  nome: string;
  icone: string;
  /** Grupo que junta várias seções (ex.: "Instrumentos"). */
  grupo?: string;
}
