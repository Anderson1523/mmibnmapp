/**
 * PORTAS DO HISTÓRICO DE MÚSICAS (contratos).
 */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { DadosDoRegistro, RegistroCantado, RegistroEditavel } from '../dominio/tipos';

/** De onde vêm os registros para MOSTRAR (a lista que o app já mantém). */
export interface FonteDeCantadas {
  lerRegistros(): RegistroCantado[];
}

/** Descobre a coleção/tema de uma música (olhando o cadastro de músicas). */
export interface ConsultaDeTema {
  tema(titulo: string): string;
}

/** Selo que classifica um título na lista. */
export type SeloDoTitulo = 'cifra' | 'sem-cifra' | 'hino' | '';

/** Integração com as telas de músicas/hinos ainda antigas. */
export interface IntegracaoDeMusicas {
  /** Abre a música (ou hino) ao tocar em um item. */
  abrir(titulo: string, artista: string): void;
  /** Diz se o título tem cifra, não tem, é hino, ou nada. */
  classificar(titulo: string): SeloDoTitulo;
  /** Pede ao app para reconstruir a lista a partir do banco (após edição). */
  ressincronizar(): void;
}

/** Os registros editáveis (tabela "musicas_cantadas"), para o ADM. */
export interface RepositorioDeRegistros {
  buscarTodos(): Promise<RegistroEditavel[]>;
  atualizar(id: string, dados: DadosDoRegistro): Promise<void>;
  excluir(id: string): Promise<void>;
}

export interface PortasDasCantadas {
  fonte: FonteDeCantadas;
  temas: ConsultaDeTema;
  musicas: IntegracaoDeMusicas;
  registros: RepositorioDeRegistros;
  sessao: SessaoDoUsuario;
}
