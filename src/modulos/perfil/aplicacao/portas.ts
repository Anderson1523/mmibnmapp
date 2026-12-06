/** PORTAS DO PERFIL (contratos: o que a tela precisa, sem dizer como). */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { DadosDoPerfil } from '../dominio/tipos';

/** Onde o perfil é guardado (Supabase, via app antigo). */
export interface RepositorioDePerfil {
  salvarDados(dados: DadosDoPerfil): Promise<void>;
  /** Envia a foto e devolve o endereço (URL) novo. */
  enviarFoto(arquivo: File): Promise<string>;
  removerFoto(): Promise<void>;
}

/** Preferências visuais do app (tema e tamanho da letra). */
export interface Aparencia {
  temaEscuroAtivo(): boolean;
  alternarTema(): void;
  escalaDaFonte(): number;
  definirEscalaDaFonte(valor: number): void;
}

/** Serviços da casca que ainda vivem no app antigo (notificação, senha, versão). */
export interface ServicosDoApp {
  permissaoDeNotificacao(): NotificationPermission | 'unsupported';
  pedirPermissaoDeNotificacao(): void;
  abrirTrocaDeSenha(): void;
  versao(): string;
  atualizarApp(): void;
  /** A foto padrão (silhueta) para quem não tem foto. */
  avatarPadrao(): string;
}

export interface PortasDoPerfil {
  perfil: RepositorioDePerfil;
  aparencia: Aparencia;
  app: ServicosDoApp;
  sessao: SessaoDoUsuario;
}
