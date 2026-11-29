/**
 * CONFIGURAÇÃO DE UM HINÁRIO
 * ----------------------------------------------------------------
 * O leitor (lista, cifra, transposição, rolagem, acordes) é o MESMO para
 * todos os hinários. Só mudam os dados e alguns nomes/chaves. Esta
 * configuração guarda TODAS essas diferenças, para que o Cantor Cristão e a
 * Harpa Cristã (e amanhã outros) sejam duas instâncias do mesmo código.
 *
 * Quem cria uma configuração: `cantor/index.tsx` e `harpa/index.tsx`.
 */
import type { Hino } from '../dominio/tipos';

/** Favoritos: chave no aparelho (+ e-mail) e, opcionalmente, tabela na nuvem. */
export interface ConfigDeFavoritos {
  /** Prefixo da chave no aparelho; o e-mail é anexado (ex.: "ibnm_cc_favs_"). */
  chaveBase: string;
  /** Tabela do Supabase para sincronizar; `null` = só no aparelho. */
  tabela: string | null;
}

/** Edições de cifra: chave no aparelho e, opcionalmente, tabela na nuvem. */
export interface ConfigDeEdicoes {
  chaveLocal: string;
  /** Tabela do Supabase (num, linhas); `null` = só no aparelho. */
  tabela: string | null;
}

/**
 * Links do YouTube. Duas origens possíveis:
 * - `lerDoAppAntigo`: o app antigo já mantém os links sincronizados (Harpa).
 * - `chaveLocal`+`tabela`: lê da nuvem com cópia no aparelho (Cantor).
 */
export interface ConfigDeLinks {
  lerDoAppAntigo?: () => Record<number, string>;
  chaveLocal?: string;
  tabela?: string;
}

export interface ConfiguracaoDoHinario {
  /** Nome da rota no app antigo (ex.: 'cantor', 'harpa'). */
  rota: string;
  /** Prefixo do id no "tom do culto"/setlist (ex.: 'cc', 'hr' → `cc:123`). */
  prefixoDoCulto: string;
  /** Como o hinário aparece nas estatísticas (ex.: 'Cantor Cristão', 'Harpa'). */
  nomeNasEstatisticas: string;
  /** Título mostrado no topo da lista (ex.: '📖 Cantor Cristão'). */
  tituloDaLista: string;
  /** Rodapé da lista. */
  rodapeDaLista: string;
  /** De onde vêm os hinos deste hinário. */
  lerHinos: () => Hino[];
  /** Endereço (PDF/imagem) da partitura de um hino. */
  caminhoDaPartitura: (hino: Hino) => string;
  /** Chave das preferências de leitura no aparelho. */
  chaveDePreferencias: string;
  favoritos: ConfigDeFavoritos;
  edicoes: ConfigDeEdicoes;
  links: ConfigDeLinks;
}
