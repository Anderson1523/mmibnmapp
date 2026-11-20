/**
 * PORTAS DA ACADEMIA (contratos)
 * Dizem O QUE os casos de uso precisam, sem dizer COMO.
 */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { DadosDoMaterial, Material } from '../dominio/tipos';

/** Um material sendo criado (com a seção e a posição na lista). */
export interface NovoMaterial extends DadosDoMaterial {
  secao: string;
  ordem: number;
  created_by: string | null;
}

export interface RepositorioDeMateriais {
  buscarTodos(): Promise<Material[]>;
  inserir(material: NovoMaterial): Promise<string>;
  atualizar(id: string, dados: Partial<Material>): Promise<void>;
  remover(id: string): Promise<void>;
}

/** Envio de arquivos grandes para o Google Drive do ministério. */
export interface EnvioAoDrive {
  disponivel(): boolean;
  conectado(): boolean;
  conectar(): Promise<boolean>;
  /** Envia e devolve o endereço do arquivo no Drive. */
  enviar(arquivo: File, nome: string, aoProgredir?: (fracao: number) => void): Promise<string>;
}

export type VigiaDeMudancas = (aoMudar: () => void) => () => void;

export interface PortasDaAcademia {
  materiais: RepositorioDeMateriais;
  drive: EnvioAoDrive;
  sessao: SessaoDoUsuario;
  vigiar: VigiaDeMudancas;
}
