/** TIPOS E CONSTANTES DO PERFIL (regras puras, sem tela e sem banco). */

/** Funções de voz que um membro pode marcar. */
export const FUNCOES_VOCAL = ['Soprano', 'Contralto', 'Tenor', 'Barítono', 'Baixo'] as const;

/** Funções de instrumento / técnica que um membro pode marcar. */
export const FUNCOES_INSTRUMENTO = ['Bateria', 'Piano', 'Contrabaixo', 'Violão', 'Guitarra', 'Mesa de som'] as const;

/** Tamanho mínimo e máximo da letra do app, em porcentagem. */
export const ESCALA_FONTE_MIN = 100;
export const ESCALA_FONTE_MAX = 150;

/** Os dados que o usuário pode editar no próprio perfil. */
export interface DadosDoPerfil {
  nome: string;
  /** 'AAAA-MM-DD' ou '' (não informado). */
  nasc: string;
  tel: string;
  wpp: boolean;
  vocal: string[];
  instr: string[];
}
