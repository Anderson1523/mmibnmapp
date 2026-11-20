/**
 * SESSÃO DO USUÁRIO — implementação usando o app antigo.
 * Cumpre a porta `SessaoDoUsuario`. Quando o login for migrado para
 * React, só este arquivo muda.
 */
import { ehAdministrador, listarUsuarios, obterUsuarioAtual, podeCuidarDoSetor } from '@/ponte/appAntigo';
import type { SessaoDoUsuario } from '../aplicacao/portas';

export const sessaoDoAppAntigo: SessaoDoUsuario = {
  usuarioAtual: obterUsuarioAtual,
  podeCuidarDoSetor,
  ehAdministrador,
  listarUsuarios,
};
