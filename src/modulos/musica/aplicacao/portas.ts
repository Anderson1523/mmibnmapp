/** PORTAS DA MÚSICA (contratos do leitor). */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { EstadoAoVivo, MusicaDoCadastro } from '../dominio/tipos';

export interface RepositorioDeMusicas {
  obter(id: string): MusicaDoCadastro | null;
  listar(): MusicaDoCadastro[];
}

export interface Favoritos {
  eh(id: string): boolean;
  /** Alterna e devolve o estado novo. */
  alternar(id: string): boolean;
  /** Ids de todas as músicas favoritas do usuário. */
  listar(): string[];
}

export interface Partituras {
  /** Caminho da partitura correspondente à música, ou '' se não houver. */
  de(musica: MusicaDoCadastro): string;
  abrir(endereco: string, titulo: string): void;
}

/** Ações que ainda vivem no app antigo (ADM e integrações). */
export interface AcoesDaMusica {
  editarCifra(id: string): void;
  excluirCifra(id: string): void;
  enviarParaSetlist(id: string): void;
  projetar(id: string): void;
  compartilharWhatsapp(id: string, aba?: string): void;
  abrirEstatisticas(titulo: string): void;
}

/** Ações de ADM da lista de músicas (janelas e fluxos do app antigo). */
export interface CadastroDeMusicas {
  adicionar(): void;
  verTitulosParecidos(): void;
  importar(): void;
  buscarCifras(): void;
  /** Exclui as músicas inteiras; devolve quantas saíram. */
  excluirVarias(ids: string[]): Promise<number>;
  /** Mensagem rápida na tela (toast). */
  avisar(mensagem: string): void;
}

/** Hinos marcados com ★ nos hinários (agrupados por hinário). */
export interface GrupoDeHinosFavoritos {
  hinario: string;
  hinos: { numero: number; titulo: string; detalhe?: string }[];
  desmarcar(numero: number): Promise<void>;
  abrir(numero: number): void;
}

export interface HinosFavoritos {
  listar(): Promise<GrupoDeHinosFavoritos[]>;
}

/** Culto ao vivo (ADM); permanece no legado por ora. */
export interface CultoAoVivo {
  estado(): EstadoAoVivo;
  iniciar(id: string, aba?: string): void;
  trocar(id: string, aba?: string): void;
  encerrar(): void;
}

export interface PortasDaMusica {
  musicas: RepositorioDeMusicas;
  favoritos: Favoritos;
  partituras: Partituras;
  acoes: AcoesDaMusica;
  aoVivo: CultoAoVivo;
  cadastro: CadastroDeMusicas;
  hinosFavoritos: HinosFavoritos;
  sessao: SessaoDoUsuario;
}
