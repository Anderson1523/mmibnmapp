/**
 * PORTAS COMPARTILHADAS
 * "Porta" é um contrato: diz o que a aplicação precisa, sem dizer como.
 * Quem cumpre o contrato fica na camada de infraestrutura.
 */
import type { UsuarioDoApp } from '../dominio/usuario';

/** Quem está usando o app e o que pode fazer. */
export interface SessaoDoUsuario {
  usuarioAtual(): UsuarioDoApp | null;
  podeCuidarDoSetor(setor: string): boolean;
  /** É ADM com acesso total (não apenas de um setor)? */
  ehAdministrador(): boolean;
  listarUsuarios(): UsuarioDoApp[];
}
