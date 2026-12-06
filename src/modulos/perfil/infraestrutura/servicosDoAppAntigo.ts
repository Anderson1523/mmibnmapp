/**
 * SERVIÇOS DA CASCA — notificação, troca de senha, versão e "atualizar".
 * Ainda vivem no app antigo (login/segurança e Web Push); aqui só delegamos.
 */
import {
  abrirTrocaDeSenha,
  atualizarAppAgora,
  avatarPadrao,
  pedirPermissaoDeNotificacao,
  permissaoDeNotificacao,
  versaoDoApp,
} from '@/ponte/appAntigo';
import type { ServicosDoApp } from '../aplicacao/portas';

export const servicosDoAppAntigo: ServicosDoApp = {
  permissaoDeNotificacao,
  pedirPermissaoDeNotificacao,
  abrirTrocaDeSenha,
  versao: versaoDoApp,
  atualizarApp: atualizarAppAgora,
  avatarPadrao,
};
