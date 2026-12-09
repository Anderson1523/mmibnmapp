/** PORTAS DO INÍCIO (contratos). */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { Escala } from '@/modulos/escala/dominio/tipos';
import type { CasosDeUsoDoSetlist } from '@/modulos/setlist/aplicacao/casosDeUsoDoSetlist';

export interface Navegacao {
  irPara(pagina: string): void;
  /** Abre a tela do SETLIST já num setlist ('atual', 'prox'…). */
  abrirSetlist(qual: string): void;
}

export interface PortasDoInicio {
  sessao: SessaoDoUsuario;
  escala: { ler(): Escala };
  /** O Início mostra o setlist da semana com as mesmas peças da tela SETLIST. */
  setlist: CasosDeUsoDoSetlist;
  /** A configuração da nuvem (onde moram os setlists) já chegou? */
  configuracaoCarregada(): boolean;
  navegacao: Navegacao;
}
