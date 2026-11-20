/**
 * PORTAS DO FINANCEIRO (contratos)
 * ----------------------------------------------------------------
 * Dizem O QUE os casos de uso precisam (buscar, salvar, enviar...),
 * sem dizer COMO. Quem cumpre cada contrato mora em `infraestrutura/`.
 * Nos testes, usamos versões falsas (`testes/portasFalsas.ts`).
 */
import type { SessaoDoUsuario } from '@/compartilhado/aplicacao/portas';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { ConfiguracaoDaDoacao, DadosDoLancamento, Doacao, Lancamento, ResumoDoMes } from '../dominio/tipos';

export interface RepositorioDeLancamentos {
  buscarTodos(): Promise<Lancamento[]>;
  /** Resumo calculado pelo banco (para quem só pode ver as saídas). */
  buscarResumoDoMes(mes: string): Promise<ResumoDoMes | null>;
  criar(dados: DadosDoLancamento, autor: UsuarioDoApp): Promise<void>;
  atualizar(id: string, dados: DadosDoLancamento): Promise<void>;
  apagar(id: string): Promise<void>;
}

export interface NovaDoacao {
  valor: number;
  codigoPix: string;
}

export interface RepositorioDeDoacoes {
  buscarTodas(): Promise<Doacao[]>;
  /** Registra a doação como pendente e devolve o id dela. */
  registrar(doacao: NovaDoacao, doador: UsuarioDoApp): Promise<string>;
  anexarComprovante(idDaDoacao: string, enderecoDoComprovante: string): Promise<void>;
  /** Cria a entrada no saldo e marca a doação como confirmada, ligada a ela. */
  confirmar(doacao: Doacao, entrada: Omit<Lancamento, 'id' | 'created_at'>, quemConfirmou: UsuarioDoApp): Promise<void>;
  recusar(idDaDoacao: string, nomeDeQuemRecusou: string): Promise<void>;
  apagar(idDaDoacao: string): Promise<void>;
  /** Apaga a doação, o arquivo do comprovante e a entrada criada por ela. */
  excluirDeVez(doacao: Doacao): Promise<void>;
}

export interface ArmazenamentoDeArquivos {
  /** Envia uma foto/PDF e devolve o endereço público. */
  enviar(pasta: string, arquivo: File): Promise<string>;
  /** Envia e, se o aparelho estiver conectado, copia para o Drive do ADM. */
  enviarComCopiaNoDrive(pasta: string, arquivo: File, pastaNoDrive: string, nomeDoArquivo: string): Promise<{ url: string; drive: string }>;
  /** Endereço que pode ser aberto agora (gera link temporário se for privado). */
  enderecoParaAbrir(endereco: string): Promise<string>;
}

export interface RepositorioDeConfiguracao {
  ler(): Partial<ConfiguracaoDaDoacao> | undefined;
  salvar(configuracao: ConfiguracaoDaDoacao): Promise<void>;
}

/** Avisa quando algo muda no banco. Devolve a função para parar de vigiar. */
export type VigiaDeMudancas = (aoMudar: () => void) => () => void;

/** Todas as portas do módulo, juntas. */
export interface PortasDoFinanceiro {
  lancamentos: RepositorioDeLancamentos;
  doacoes: RepositorioDeDoacoes;
  arquivos: ArmazenamentoDeArquivos;
  configuracao: RepositorioDeConfiguracao;
  sessao: SessaoDoUsuario;
  vigiar: VigiaDeMudancas;
}
