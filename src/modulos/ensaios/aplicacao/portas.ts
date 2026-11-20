/** PORTAS DOS ENSAIOS (contratos). */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { Ensaio } from '../dominio/tipos';

export interface RepositorioDeEnsaios {
  ler(): Ensaio[];
  salvar(ensaios: Ensaio[]): Promise<void>;
}

/** Abre o metrônomo / afinador do app. */
export interface Ferramentas {
  abrir(): void;
}

export interface PortasDosEnsaios {
  ensaios: RepositorioDeEnsaios;
  ferramentas: Ferramentas;
  sessao: SessaoDoUsuario;
}
