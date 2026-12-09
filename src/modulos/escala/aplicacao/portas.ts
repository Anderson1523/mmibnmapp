/** PORTAS DA ESCALA (contratos). */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { Escala, Presenca, PreferenciasDaEscala, StatusDePresenca } from '../dominio/tipos';

export interface RepositorioDaEscala {
  ler(): Escala;
}

export interface PreferenciasGuardadas {
  ler(): PreferenciasDaEscala;
  salvar(preferencias: PreferenciasDaEscala): void;
}

/** Confirmações de presença da semana. */
export interface Presencas {
  de(email: string | undefined): Presenca | null;
  /** Grava, avisa os ADMs e reabre a tela (fluxo do app antigo). */
  confirmar(status: StatusDePresenca, obs: string): Promise<void>;
}

/** Coisas do app antigo que a Escala usa. */
export interface ServicosDaEscala {
  /** Importa a planilha escolhida no campo de arquivo. */
  importarPlanilha(campo: HTMLInputElement): void;
  ehAdministradorPrincipal(): boolean;
  formatarNome(nome: string): string;
}

export interface PortasDaEscala {
  escala: RepositorioDaEscala;
  preferencias: PreferenciasGuardadas;
  presencas: Presencas;
  servicos: ServicosDaEscala;
  sessao: SessaoDoUsuario;
}
