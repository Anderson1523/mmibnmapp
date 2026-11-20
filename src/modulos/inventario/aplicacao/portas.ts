/**
 * PORTAS DO INVENTÁRIO (contratos)
 * Dizem O QUE os casos de uso precisam, sem dizer COMO.
 * Quem cumpre cada contrato mora em `infraestrutura/`.
 */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { DadosDoEquipamento, Equipamento, ListasPersonalizadas, MovimentacaoDoLog } from '../dominio/tipos';

export interface RepositorioDeEquipamentos {
  buscarTodos(): Promise<Equipamento[]>;
  criar(dados: DadosDoEquipamento, autor: UsuarioDoApp): Promise<void>;
  atualizar(id: string, dados: DadosDoEquipamento): Promise<void>;
  apagar(id: string): Promise<void>;
}

export interface RepositorioDoLog {
  /** As últimas movimentações (criou/editou/apagou). */
  buscarUltimas(limite: number): Promise<MovimentacaoDoLog[]>;
}

export interface ArmazenamentoDeFotos {
  /** Envia a foto e, se possível, copia para o Drive do ADM. */
  enviarComCopiaNoDrive(pasta: string, arquivo: File, pastaNoDrive: string, nomeDoArquivo: string): Promise<{ url: string; drive: string }>;
}

export interface RepositorioDeListas {
  ler(): ListasPersonalizadas;
  salvar(listas: ListasPersonalizadas): Promise<void>;
}

/** Avisa quando algo muda no banco. Devolve a função para parar de vigiar. */
export type VigiaDeMudancas = (aoMudar: () => void) => () => void;

export interface PortasDoInventario {
  equipamentos: RepositorioDeEquipamentos;
  log: RepositorioDoLog;
  fotos: ArmazenamentoDeFotos;
  listas: RepositorioDeListas;
  sessao: SessaoDoUsuario;
  vigiar: VigiaDeMudancas;
}
