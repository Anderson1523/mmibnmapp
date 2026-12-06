/**
 * CASOS DE USO DO PERFIL
 * Cada ação do usuário é um método simples que encaminha para a porta certa.
 * (A tela cuida do estado React; aqui não há estado.)
 */
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { DadosDoPerfil } from '../dominio/tipos';
import type { PortasDoPerfil } from './portas';

export function criarCasosDeUsoDoPerfil(portas: PortasDoPerfil) {
  return {
    usuario: (): UsuarioDoApp | null => portas.sessao.usuarioAtual(),
    ehAdministrador: (): boolean => portas.sessao.ehAdministrador(),

    salvarDados: (dados: DadosDoPerfil): Promise<void> => portas.perfil.salvarDados(dados),
    enviarFoto: (arquivo: File): Promise<string> => portas.perfil.enviarFoto(arquivo),
    removerFoto: (): Promise<void> => portas.perfil.removerFoto(),

    temaEscuroAtivo: (): boolean => portas.aparencia.temaEscuroAtivo(),
    alternarTema: (): void => portas.aparencia.alternarTema(),
    escalaDaFonte: (): number => portas.aparencia.escalaDaFonte(),
    definirEscalaDaFonte: (valor: number): void => portas.aparencia.definirEscalaDaFonte(valor),

    permissaoDeNotificacao: () => portas.app.permissaoDeNotificacao(),
    pedirPermissaoDeNotificacao: (): void => portas.app.pedirPermissaoDeNotificacao(),
    abrirTrocaDeSenha: (): void => portas.app.abrirTrocaDeSenha(),
    versao: (): string => portas.app.versao(),
    atualizarApp: (): void => portas.app.atualizarApp(),
    avatarPadrao: (): string => portas.app.avatarPadrao(),
  };
}

export type CasosDeUsoDoPerfil = ReturnType<typeof criarCasosDeUsoDoPerfil>;
