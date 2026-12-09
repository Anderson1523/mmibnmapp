/**
 * PONTE COM O APP ANTIGO
 * ----------------------------------------------------------------
 * Enquanto a migração não termina, o app antigo (public/legado/*.js e o
 * index.html) continua cuidando do login, do menu e de várias telas.
 *
 * Este arquivo é o ÚNICO lugar do código novo que conversa com ele.
 * Nenhum componente React deve usar `window.algumaCoisa` diretamente:
 * sempre passe por uma função daqui. Assim, quando o app antigo sumir,
 * só este arquivo precisa mudar.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';

export type { UsuarioDoApp };


/* ------------------------------------------------------------------
 * Variáveis globais criadas pelo app antigo.
 * `let`/`const` no topo de um <script> comum não viram window.xxx,
 * mas continuam acessíveis pelo nome — por isso usamos `declare`.
 * ------------------------------------------------------------------ */
/** Um áudio (voz) de uma música do cadastro. */
export interface AudioDaMusicaDoApp {
  nome: string;
  url: string;
}

/** A escala do ministério como o app guarda (DB.escala / ESCALA_SEED). */
export interface EscalaDoApp {
  colunas: string[];
  linhas: { periodoInicio?: string; periodoFim?: string; celulas: Record<string, string> }[];
}

/** Confirmação de presença de um membro na semana (DB.presencas). */
export interface PresencaDoApp {
  status?: string;
  obs?: string;
}

/** Uma música do cadastro do app (lista DB.musicas). */
export interface MusicaDoApp {
  id: string;
  titulo?: string;
  artista?: string;
  tema?: string;
  cifra?: string;
  letra?: string;
  youtube?: string;
  audios?: AudioDaMusicaDoApp[];
  publicada?: boolean;
  origem?: string;
}

declare const sb: SupabaseClient | null;
declare let APP_CFG: Record<string, unknown> | undefined;
declare let DB:
  | {
      usuarios?: UsuarioDoApp[];
      musicas?: MusicaDoApp[];
      favoritos?: Record<string, string[]>;
      presencas?: Record<string, PresencaDoApp>;
    }
  | undefined;
declare let AO_VIVO: { ativo?: boolean; musica_id?: string; aba?: string } | undefined;
declare const MUSICAS_CANTADAS: unknown[] | undefined;
declare const HINOS: unknown[] | undefined;
declare const ROTAS: Record<string, (argumento?: string) => string>;
declare const AVATAR_PADRAO: string | undefined;
declare const APP_V: string | undefined;

/** Funções que o app antigo pendura em `window`. */
interface FuncoesDoAppAntigo {
  usuarioAtual?: () => UsuarioDoApp | null;
  toast?: (mensagem: string) => void;
  salvarConfig?: (chave: string, valor: unknown) => Promise<unknown>;
  podeSetor?: (setor: string) => boolean;
  ehPrincipal?: () => boolean;
  modoUsuario?: () => boolean;
  go?: (pagina: string, argumento?: string) => void;
  ehAdmin?: () => boolean;
  abrirPorTitulo?: (titulo: string, artista: string) => void;
  reduzImagem?: (arquivo: Blob, lado: number, qualidade: number) => Promise<Blob>;
  __drive?: {
    ok: () => boolean;
    conectado: () => boolean;
    conectar: () => Promise<boolean>;
    sobe: (arquivo: Blob, nome: string, pastaNoDrive: string, aoProgredir?: (fracao: number) => void) => Promise<string>;
  };
  anexoCompleto?: (
    caminho: string,
    arquivo: File,
    nomeArquivo: string,
    pastaNoDrive: string,
  ) => Promise<{ url: string; drive: string }>;
  __secAtual?: string;
  /* --- Casca / Perfil (ainda no app antigo) --- */
  montaMenu?: () => void;
  filaEnvia?: (acao: string, argumentos: unknown[]) => void;
  appFontScale?: () => number;
  setAppFont?: (valor: number) => void;
  pedirPermissaoNotif?: () => void;
  modalTrocarSenha?: () => void;
  atualizarAgora?: () => void;
  /* --- Música (leitor): ações delegadas ao legado --- */
  saveDB?: () => void;
  partituraDe?: (musica: MusicaDoApp) => string;
  editorCifra?: (id: string) => void;
  excluirMusicaCifra?: (id: string) => void;
  enviarPraPlaylist?: (id: string) => void;
  projetar?: (id: string) => void;
  musWhats?: (id: string, aba?: string) => void;
  iniciarAoVivo?: (id: string, aba?: string) => void;
  trocarAoVivo?: (id: string, aba?: string) => void;
  encerrarAoVivo?: () => void;
  /* --- Lista de Músicas (ADM): ações delegadas ao legado --- */
  modalNovaMusica?: () => void;
  abrirMusica?: (id: string, aba?: string) => void;
  modalTitulosParecidos?: () => void;
  excluirMusicaInteira?: (id: string) => Promise<void>;
  /* --- Escala --- */
  escalaAtiva?: () => EscalaDoApp;
  confirmarPresenca?: (status: string) => Promise<void>;
  importarEscala?: (campo: HTMLInputElement) => void;
  capTitulo?: (texto: string) => string;
}

function appAntigo(): FuncoesDoAppAntigo {
  return window as unknown as FuncoesDoAppAntigo;
}

/* ---------------------------- Banco de dados ---------------------------- */

/** O cliente do Supabase já logado, criado pelo app antigo. */
export function obterClienteSupabase(): SupabaseClient {
  if (typeof sb === 'undefined' || !sb) {
    throw new Error('O Supabase ainda não foi iniciado pelo app.');
  }
  return sb;
}

/* ------------------------------- Usuário -------------------------------- */

export function obterUsuarioAtual(): UsuarioDoApp | null {
  try {
    return appAntigo().usuarioAtual?.() ?? null;
  } catch {
    return null;
  }
}

export function listarUsuarios(): UsuarioDoApp[] {
  try {
    return (typeof DB !== 'undefined' && DB?.usuarios) || [];
  } catch {
    return [];
  }
}

/** O cadastro de músicas do app (para descobrir coleção/tema, cifra…). */
export function listarMusicasDoApp(): MusicaDoApp[] {
  try {
    return (typeof DB !== 'undefined' && DB?.musicas) || [];
  } catch {
    return [];
  }
}

/** A lista de músicas já cantadas que o app mantém (MUSICAS_CANTADAS). */
export function obterRegistrosCantados(): unknown[] {
  try {
    return typeof MUSICAS_CANTADAS !== 'undefined' && Array.isArray(MUSICAS_CANTADAS) ? MUSICAS_CANTADAS : [];
  } catch {
    return [];
  }
}

/** Abre a música ou hino correspondente a um título (tela ainda antiga). */
export function abrirPorTitulo(titulo: string, artista: string): void {
  try {
    appAntigo().abrirPorTitulo?.(titulo, artista);
  } catch {
    /* função indisponível: ignora */
  }
}

/** Reconstrói a lista de músicas cantadas a partir do banco (após uma edição). */
export function ressincronizarCantadas(): void {
  try {
    (appAntigo() as { cloudCantadas?: () => void }).cloudCantadas?.();
  } catch {
    /* indisponível: ignora */
  }
}

/** Classifica um título para o selo: tem cifra, não tem, é hino, ou nada. */
export function classificarTitulo(titulo: string): 'cifra' | 'sem-cifra' | 'hino' | '' {
  try {
    const app = appAntigo() as {
      acharMusicaApp?: (t: string) => string | undefined;
      acharCifraApp?: (t: string) => string | undefined;
      acharHinoApp?: (t: string) => unknown;
    };
    const idMusica = app.acharMusicaApp?.(titulo) || app.acharCifraApp?.(titulo);
    if (idMusica) {
      const musica = listarMusicasDoApp().find((m) => m.id === idMusica);
      return musica?.cifra ? 'cifra' : 'sem-cifra';
    }
    if (app.acharHinoApp?.(titulo)) return 'hino';
  } catch {
    /* indisponível */
  }
  return '';
}

/** Pergunta ao sistema de permissões antigo se o usuário cuida de um setor. */
export function podeCuidarDoSetor(setor: string): boolean {
  try {
    return !!appAntigo().podeSetor?.(setor);
  } catch {
    return false;
  }
}

/** O usuário atual é ADM (acesso total)? */
export function ehAdministrador(): boolean {
  try {
    return !!appAntigo().ehAdmin?.();
  } catch {
    return false;
  }
}

/* ---------------------------- Configurações ----------------------------- */

export function lerConfiguracao<T>(chave: string): T | undefined {
  try {
    return (typeof APP_CFG !== 'undefined' ? APP_CFG?.[chave] : undefined) as T | undefined;
  } catch {
    return undefined;
  }
}

export async function salvarConfiguracao(chave: string, valor: unknown): Promise<void> {
  const salvar = appAntigo().salvarConfig;
  if (!salvar) throw new Error('Configurações indisponíveis no momento.');
  await salvar(chave, valor);
}

/* ------------------------------ Interface ------------------------------- */

/** Mostra a mensagem curta no rodapé da tela (o "toast"). */
export function mostrarAviso(mensagem: string): void {
  try {
    appAntigo().toast?.(mensagem);
  } catch {
    /* sem toast disponível: ignora */
  }
}

export function irParaPagina(pagina: string, argumento?: string): void {
  appAntigo().go?.(pagina, argumento);
}

/** Avisa ao sistema de permissões antigo qual seção está aberta. */
export function marcarSecaoAberta(secao: string): void {
  appAntigo().__secAtual = secao;
}

/** A lista de hinos do Cantor Cristão (window.HINOS). */
export function obterHinos(): unknown[] {
  try {
    return typeof HINOS !== 'undefined' && Array.isArray(HINOS) ? HINOS : [];
  } catch {
    return [];
  }
}

/** Deslocamento (meios-tons) do "tom do culto" para um item (ex.: "cc:123"). */
export function tomDoCulto(idDoItem: string): number {
  try {
    const fn = (appAntigo() as { tomCulto?: (id: string) => number }).tomCulto;
    return fn ? Number(fn(idDoItem)) || 0 : 0;
  } catch {
    return 0;
  }
}

/** Abre a partitura (PDF/imagem) no visualizador do app antigo. */
export function abrirPartitura(endereco: string, titulo: string): void {
  try {
    const fn = (appAntigo() as { abrirPartitura?: (url: string, titulo: string) => void }).abrirPartitura;
    if (fn) fn(endereco, titulo);
    else window.open(endereco, '_blank', 'noopener');
  } catch {
    /* indisponível */
  }
}

/** Abre as estatísticas de uma música (modal instalado pelo módulo Cantadas). */
export function abrirEstatisticasDaMusica(titulo: string, hinario: string): void {
  try {
    (window as unknown as { abrirEstatisticasMusica?: (t: string, h?: string) => void }).abrirEstatisticasMusica?.(titulo, hinario);
  } catch {
    /* indisponível */
  }
}

/** Abre as ferramentas do app antigo (metrônomo / afinador). */
export function abrirFerramentas(): void {
  try {
    (appAntigo() as { abrirFerramentas?: () => void }).abrirFerramentas?.();
  } catch {
    /* ferramentas indisponíveis: ignora */
  }
}

/* -------------------- Outros hinários (Harpa e HCC) --------------------- */

/** A lista de hinos da Harpa Cristã (window.HARPA) — mesma forma do Cantor. */
export function obterHinosDaHarpa(): unknown[] {
  try {
    const lista = (window as unknown as { HARPA?: unknown[] }).HARPA;
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

/** Links do YouTube da Harpa já sincronizados pelo app antigo (ibnm_hr_yt). */
export function obterLinksDaHarpa(): Record<number, string> {
  try {
    return JSON.parse(localStorage.getItem('ibnm_hr_yt') || '{}') || {};
  } catch {
    return {};
  }
}

/** Um hino do HCC como o app antigo entrega (Supabase hcc_hinos + Coletânea). */
export interface HinoHccBruto {
  n: number;
  titulo: string;
  tom: string;
  /** A cifra em texto livre (acorde em cima da letra); vazio se só houver PDF. */
  texto: string;
  /** Tem página de partitura (PDF) no site da Coletânea HCC. */
  site: boolean;
  youtube: string;
}

/** Carrega (Supabase + cache local) e devolve a lista completa do HCC. */
export async function carregarListaHcc(): Promise<HinoHccBruto[]> {
  const app = window as unknown as {
    hccCarrega?: (forca?: boolean) => Promise<unknown>;
    hccTodos?: () => HinoHccBruto[];
  };
  try {
    if (app.hccCarrega) await app.hccCarrega();
    return app.hccTodos ? app.hccTodos() : [];
  } catch {
    return [];
  }
}

/** Abre a página (PDF) de um hino no site da Coletânea (HCC ou Cantor). */
export function abrirPaginaDaColetanea(numero: number, livro: 'cc' | 'hcc'): void {
  try {
    (window as unknown as { abrirSiteHino?: (l: string, n: number) => void }).abrirSiteHino?.(livro, numero);
  } catch {
    /* indisponível: ignora */
  }
}

/* ----------------------- Culto / Setlist (leitura) ---------------------- */

/** Toda a configuração sincronizada do app (APP_CFG) — p/ enumerar setlists. */
export function obterConfigCompleta(): Record<string, unknown> {
  try {
    return typeof APP_CFG !== 'undefined' && APP_CFG ? APP_CFG : {};
  } catch {
    return {};
  }
}

/** A playlist publicada antiga (DB.playlist), usada como reserva pelo setlist. */
export function obterPlaylistLegada(): unknown {
  try {
    return (typeof DB !== 'undefined' && (DB as { playlist?: unknown })?.playlist) || null;
  } catch {
    return null;
  }
}

/** Um hino do HCC pelo número (para o nome/tom nos itens do setlist). */
export function obterHinoHcc(numero: number): HinoHccBruto | null {
  try {
    const fn = (window as unknown as { hccHino?: (n: number) => HinoHccBruto }).hccHino;
    return fn ? fn(numero) : null;
  } catch {
    return null;
  }
}

/** Abre um item do setlist (hino/música) na tela correspondente (ainda antiga). */
export function abrirItemDoSetlist(id: string, contexto?: string): void {
  try {
    (window as unknown as { abrirItem?: (id: string, ctx?: string) => void }).abrirItem?.(id, contexto);
  } catch {
    /* indisponível: ignora */
  }
}

/** Os ids (cc:/hr:/hcc:/música) de um setlist (''=esta, 'prox', ou slx_/slq_). */
export function obterItensDoSetlist(qual?: string): string[] {
  try {
    const fn = (window as unknown as { setlistDe?: (q?: string) => { itens?: string[] } | null }).setlistDe;
    const sl = fn ? fn(qual) : null;
    return sl && Array.isArray(sl.itens) ? sl.itens : [];
  } catch {
    return [];
  }
}

/** Projeta a letra de um item. O módulo do projetor React troca isto em window. */
export function projetarItemDoCulto(id: string): void {
  try {
    (window as unknown as { projetar?: (id: string) => void }).projetar?.(id);
  } catch {
    /* indisponível */
  }
}

/** Projeta todas as letras de um setlist em sequência. */
export function projetarSetlistDoCulto(contexto: string): void {
  try {
    (window as unknown as { projetarSetlist?: (ctx: string) => void }).projetarSetlist?.(contexto);
  } catch {
    /* indisponível */
  }
}

/** Abre o editor de setlist do ADM (ainda no app antigo). */
export function montarSetlist(qual: string): void {
  try {
    (window as unknown as { modalPlaylist?: (q: string) => void }).modalPlaylist?.(qual);
  } catch {
    /* ignora */
  }
}

/** Cria um setlist extra (ADM, app antigo). */
export function criarSetlistNovo(): void {
  try {
    (window as unknown as { criarSetlistExtra?: () => void }).criarSetlistExtra?.();
  } catch {
    /* ignora */
  }
}

/** Adiciona um evento ao setlist (ADM, app antigo). */
export function novoEventoNoSetlist(contexto: string): void {
  try {
    (window as unknown as { plNovoEvento?: (c: string) => void }).plNovoEvento?.(contexto);
  } catch {
    /* ignora */
  }
}

/** Compartilha o setlist como imagem (app antigo). */
export function compartilharSetlist(): void {
  try {
    (window as unknown as { compartilharSetlist?: () => void }).compartilharSetlist?.();
  } catch {
    /* ignora */
  }
}

/* ------------------------------- Arquivos ------------------------------- */

export async function reduzirImagem(arquivo: Blob, lado = 1600, qualidade = 0.8): Promise<Blob> {
  const reduzir = appAntigo().reduzImagem;
  if (!reduzir) return arquivo;
  try {
    return await reduzir(arquivo, lado, qualidade);
  } catch {
    return arquivo;
  }
}

/**
 * Envia o arquivo para o app e, se o aparelho estiver conectado ao Google
 * Drive do ADM, também copia para lá. Quem faz isso ainda é o código antigo.
 */
export async function enviarArquivoComCopiaNoDrive(
  caminho: string,
  arquivo: File,
  nomeArquivo: string,
  pastaNoDrive: string,
): Promise<{ url: string; drive: string }> {
  const enviar = appAntigo().anexoCompleto;
  if (!enviar) throw new Error('Envio de arquivos indisponível no momento.');
  return enviar(caminho, arquivo, nomeArquivo, pastaNoDrive);
}

/* --------------------------- Botão "voltar" ---------------------------- */

/**
 * O app antigo trata o "voltar" do celular (e a tecla Esc) com a função
 * window.__voltar. Ela não conhece as janelas React; por isso, enquanto
 * houver uma aberta, o "voltar" fecha a janela em vez de trocar de página.
 */
const janelasAbertas: Array<() => void> = [];
let voltarJaIntegrado = false;

function integrarComOVoltarDoApp(): void {
  if (voltarJaIntegrado) return;
  const janela = window as unknown as { __voltar?: () => boolean };
  const voltarDoApp = janela.__voltar;
  if (typeof voltarDoApp !== 'function') return;
  voltarJaIntegrado = true;
  janela.__voltar = function () {
    const fecharJanela = janelasAbertas[janelasAbertas.length - 1];
    if (fecharJanela) {
      fecharJanela();
      return true;
    }
    return voltarDoApp.apply(this);
  };
}

/** Avisa que uma janela React abriu. Devolve a função para avisar que fechou. */
export function registrarJanelaAberta(fechar: () => void): () => void {
  integrarComOVoltarDoApp();
  janelasAbertas.push(fechar);
  return () => {
    const posicao = janelasAbertas.lastIndexOf(fechar);
    if (posicao >= 0) janelasAbertas.splice(posicao, 1);
  };
}

/** O navegador já transforma o Esc em "voltar" (CloseWatcher)? */
export function navegadorTrataEscComoVoltar(): boolean {
  return voltarJaIntegrado && 'CloseWatcher' in window;
}

/* ------------------------------ Google Drive ----------------------------- */

/** O Google Drive do ADM está disponível neste aparelho (tem Client ID)? */
export function driveDisponivel(): boolean {
  try {
    return !!appAntigo().__drive?.ok();
  } catch {
    return false;
  }
}

/** O aparelho já está conectado ao Google Drive? */
export function driveConectado(): boolean {
  try {
    return !!appAntigo().__drive?.conectado();
  } catch {
    return false;
  }
}

/** Abre a janela do Google para conectar o Drive. */
export function conectarDrive(): Promise<boolean> {
  const drive = appAntigo().__drive;
  return drive ? drive.conectar() : Promise.resolve(false);
}

/** Envia um arquivo para uma pasta do Google Drive; devolve o id do arquivo. */
export function enviarAoDrive(
  arquivo: Blob,
  nome: string,
  pastaNoDrive: string,
  aoProgredir?: (fracao: number) => void,
): Promise<string> {
  const drive = appAntigo().__drive;
  if (!drive) return Promise.reject(new Error('Google Drive indisponível neste aparelho.'));
  return drive.sobe(arquivo, nome, pastaNoDrive, aoProgredir);
}

/* -------------------------------- Rotas --------------------------------- */

/** A tabela de páginas do app antigo: nome da página → função que desenha. */
export function obterTabelaDeRotas(): Record<string, (argumento?: string) => string> | null {
  return typeof ROTAS !== 'undefined' ? ROTAS : null;
}

/* ----------------------------- Perfil / casca --------------------------- */

/** Redesenha o menu lateral do app antigo (nome e foto do usuário). */
export function reconstruirMenu(): void {
  try {
    appAntigo().montaMenu?.();
  } catch {
    /* menu indisponível: ignora */
  }
}

/** Guarda uma mutação na fila offline do app (reenvia quando voltar a rede). */
export function enfileirarMutacao(acao: string, argumentos: unknown[]): void {
  try {
    appAntigo().filaEnvia?.(acao, argumentos);
  } catch {
    /* fila indisponível: ignora */
  }
}

/** Troca a foto que aparece no topo (cabeçalho) do app antigo. */
export function definirAvatarNoTopo(endereco: string): void {
  const img = document.getElementById('topAvatar') as HTMLImageElement | null;
  if (img) img.src = endereco;
}

/** A foto padrão (silhueta) usada quando o usuário não tem foto. */
export function avatarPadrao(): string {
  try {
    return typeof AVATAR_PADRAO !== 'undefined' && AVATAR_PADRAO ? AVATAR_PADRAO : '';
  } catch {
    return '';
  }
}

/** O app está no modo escuro? */
export function temaEscuroAtivo(): boolean {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

/** Alterna entre o modo claro e o escuro (e lembra a escolha). */
export function alternarTemaEscuro(): void {
  const escuro = temaEscuroAtivo();
  try {
    if (escuro) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('ibnm_tema', 'claro');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('ibnm_tema', 'dark');
    }
  } catch {
    /* sem localStorage: ao menos a troca visual vale nesta sessão */
  }
}

/** Tamanho atual da letra do app, em porcentagem (100 a 150). */
export function escalaDaFonte(): number {
  try {
    const ler = appAntigo().appFontScale;
    if (ler) return ler();
    const valor = parseInt(localStorage.getItem('ibnm_fscale') || '100', 10);
    return Number.isFinite(valor) ? Math.min(150, Math.max(100, valor)) : 100;
  } catch {
    return 100;
  }
}

/** Define o tamanho da letra do app (aplica em todas as telas e lembra). */
export function definirEscalaDaFonte(valor: number): void {
  try {
    appAntigo().setAppFont?.(valor);
  } catch {
    /* indisponível: ignora */
  }
}

/** Estado da permissão de notificações do navegador neste aparelho. */
export function permissaoDeNotificacao(): NotificationPermission | 'unsupported' {
  return 'Notification' in window ? Notification.permission : 'unsupported';
}

/** Pede a permissão de notificações (e assina o push) via app antigo. */
export function pedirPermissaoDeNotificacao(): void {
  try {
    appAntigo().pedirPermissaoNotif?.();
  } catch {
    /* indisponível: ignora */
  }
}

/** Abre a janela de troca de senha do app antigo (login/segurança). */
export function abrirTrocaDeSenha(): void {
  try {
    appAntigo().modalTrocarSenha?.();
  } catch {
    /* indisponível: ignora */
  }
}

/** O rótulo da versão do app (APP_V) para mostrar na tela. */
export function versaoDoApp(): string {
  try {
    return typeof APP_V !== 'undefined' && APP_V ? String(APP_V) : '';
  } catch {
    return '';
  }
}

/** Força a atualização do app (limpa cache e recarrega) via app antigo. */
export function atualizarAppAgora(): void {
  try {
    appAntigo().atualizarAgora?.();
  } catch {
    /* indisponível: ignora */
  }
}

/* --------------------- Música do cadastro (leitor) ---------------------- */

/** Uma música do cadastro pelo id (ou null). */
export function obterMusicaDoApp(id: string): MusicaDoApp | null {
  return listarMusicasDoApp().find((m) => m.id === id) ?? null;
}

/** A tabela de favoritos (por e-mail) do app antigo, criando-a se faltar. */
function tabelaDeFavoritos(): Record<string, string[]> {
  try {
    if (typeof DB === 'undefined' || !DB) return {};
    if (!DB.favoritos) DB.favoritos = {};
    return DB.favoritos;
  } catch {
    return {};
  }
}

/** A música está nos favoritos do usuário atual? */
export function ehMusicaFavorita(id: string): boolean {
  const u = obterUsuarioAtual();
  if (!u?.email) return false;
  return (tabelaDeFavoritos()[u.email] || []).includes(id);
}

/** Marca/desmarca a música como favorita (local) e devolve o estado novo. */
export function alternarMusicaFavorita(id: string): boolean {
  const u = obterUsuarioAtual();
  if (!u?.email) return false;
  const favoritos = tabelaDeFavoritos();
  const lista = favoritos[u.email] || (favoritos[u.email] = []);
  const posicao = lista.indexOf(id);
  let agora: boolean;
  if (posicao < 0) {
    lista.push(id);
    agora = true;
    mostrarAviso('Adicionada aos favoritos ⭐');
  } else {
    lista.splice(posicao, 1);
    agora = false;
    mostrarAviso('Removida dos favoritos');
  }
  try {
    appAntigo().saveDB?.();
  } catch {
    /* sem persistência: ao menos vale nesta sessão */
  }
  gravarFavoritoNaNuvem(id, agora);
  return agora;
}

declare const _sessaoId: string | null | undefined;
let filaDeFavoritos: Promise<void> = Promise.resolve();

/**
 * Grava o favorito no Supabase (tabela favoritos), como o toggleFav antigo:
 * sem isso a ★ some quando o app recarrega da nuvem e não passa para outro
 * aparelho. Roda em segundo plano; sem internet, fica só no aparelho.
 */
function gravarFavoritoNaNuvem(id: string, marcado: boolean): void {
  try {
    const usuario = typeof _sessaoId !== 'undefined' ? _sessaoId : null;
    if (!usuario || typeof sb === 'undefined' || !sb) return;
    const cliente = sb;
    // Em fila: dois toques rápidos gravam na ordem certa (marca → desmarca).
    filaDeFavoritos = filaDeFavoritos
      .then(() =>
        marcado
          ? cliente.from('favoritos').insert({ user_id: usuario, musica_id: id })
          : cliente.from('favoritos').delete().eq('user_id', usuario).eq('musica_id', id),
      )
      .then(
        () => undefined,
        () => undefined,
      );
  } catch {
    /* indisponível */
  }
}

/** A partitura (PDF/imagem) que corresponde a uma música, se houver. */
export function partituraDaMusica(musica: MusicaDoApp): string {
  try {
    return appAntigo().partituraDe?.(musica) || '';
  } catch {
    return '';
  }
}

/** Abre o editor de cifra do ADM (app antigo). */
export function editarCifraDaMusica(id: string): void {
  try {
    appAntigo().editorCifra?.(id);
  } catch {
    /* indisponível */
  }
}

/** Exclui a cifra da música (ADM, app antigo). */
export function excluirCifraDaMusica(id: string): void {
  try {
    appAntigo().excluirMusicaCifra?.(id);
  } catch {
    /* indisponível */
  }
}

/** Envia a música para o SETLIST (ADM, app antigo). */
export function enviarMusicaParaSetlist(id: string): void {
  try {
    appAntigo().enviarPraPlaylist?.(id);
  } catch {
    /* indisponível */
  }
}

/** Projeta a letra da música (overlay do projetor React). */
export function projetarMusica(id: string): void {
  try {
    appAntigo().projetar?.(id);
  } catch {
    /* indisponível */
  }
}

/** Compartilha a música (cifra ou letra) no WhatsApp (app antigo). */
export function compartilharMusicaNoWhatsapp(id: string, aba?: string): void {
  try {
    appAntigo().musWhats?.(id, aba);
  } catch {
    /* indisponível */
  }
}

/** Estado atual do "culto ao vivo" (ADM). */
export interface EstadoAoVivo {
  ativo: boolean;
  musica_id?: string;
  aba?: string;
}

export function estadoAoVivo(): EstadoAoVivo {
  try {
    if (typeof AO_VIVO !== 'undefined' && AO_VIVO) {
      return { ativo: !!AO_VIVO.ativo, musica_id: AO_VIVO.musica_id, aba: AO_VIVO.aba };
    }
  } catch {
    /* indisponível */
  }
  return { ativo: false };
}

export function iniciarMusicaAoVivo(id: string, aba?: string): void {
  try {
    appAntigo().iniciarAoVivo?.(id, aba);
  } catch {
    /* indisponível */
  }
}

export function trocarMusicaAoVivo(id: string, aba?: string): void {
  try {
    appAntigo().trocarAoVivo?.(id, aba);
  } catch {
    /* indisponível */
  }
}

export function encerrarMusicaAoVivo(): void {
  try {
    appAntigo().encerrarAoVivo?.();
  } catch {
    /* indisponível */
  }
}

/* ------------------------ Lista de Músicas (ADM) ------------------------ */

/** Ids das músicas favoritas do usuário atual. */
export function listarIdsDeMusicasFavoritas(): string[] {
  const u = obterUsuarioAtual();
  if (!u?.email) return [];
  return [...(tabelaDeFavoritos()[u.email] || [])];
}

/** Abre a janela antiga "Adicionar música". */
export function abrirNovaMusica(): void {
  appAntigo().modalNovaMusica?.();
}

/** Abre a janela antiga "Títulos parecidos". */
export function abrirTitulosParecidos(): void {
  appAntigo().modalTitulosParecidos?.();
}

/**
 * Exclui várias músicas inteiras pelo fluxo antigo (excluirMusicaInteira),
 * sem repetir as confirmações para cada uma — quem chama já confirmou.
 * Devolve quantas foram excluídas.
 */
export async function excluirMusicasInteiras(ids: string[]): Promise<number> {
  const excluir = appAntigo().excluirMusicaInteira;
  if (!excluir) return 0;
  const confirmarOriginal = window.confirm;
  window.confirm = () => true;
  let feitas = 0;
  try {
    for (const id of ids) {
      try {
        await excluir(id);
        // O fluxo antigo não lança erro quando o banco recusa: só conta se a
        // música realmente saiu do cadastro.
        if (!obterMusicaDoApp(id)) feitas++;
      } catch {
        /* segue para a próxima */
      }
    }
  } finally {
    window.confirm = confirmarOriginal;
  }
  return feitas;
}

/**
 * Avisa ao app antigo qual lista de músicas está aberta ('musicas' ou
 * 'favoritos'): ele usa isso para voltar ao lugar certo depois de excluir.
 */
declare let paginaMusicas: string | undefined;
export function definirListaDeMusicasAberta(pagina: 'musicas' | 'favoritos'): void {
  try {
    if (typeof paginaMusicas !== 'undefined') paginaMusicas = pagina;
  } catch {
    /* indisponível: ignora */
  }
}

/* -------------------------------- Escala -------------------------------- */

/** A escala em uso (a importada ou, se não houver, a de exemplo). */
export function obterEscalaDoApp(): EscalaDoApp {
  try {
    const escala = appAntigo().escalaAtiva?.();
    if (escala && Array.isArray(escala.colunas)) return { colunas: escala.colunas, linhas: escala.linhas || [] };
  } catch {
    /* indisponível */
  }
  return { colunas: [], linhas: [] };
}

/** A presença (desta semana) do membro com este e-mail, ou null. */
export function presencaNaSemana(email: string | undefined): PresencaDoApp | null {
  if (!email) return null;
  try {
    const presencas = (typeof DB !== 'undefined' && DB?.presencas) || {};
    return presencas[email] || presencas[email.toLowerCase()] || null;
  } catch {
    return null;
  }
}

/**
 * Confirma (ou recusa) a presença pelo fluxo antigo, que grava, avisa os ADMs
 * e reabre a Escala. Ele lê a observação do campo #presObs (o da tela, ou um
 * escondido criado só durante a chamada).
 */
export async function confirmarPresencaNaEscala(status: 'confirmado' | 'ausente', obs: string): Promise<void> {
  const confirmar = appAntigo().confirmarPresenca;
  if (!confirmar) return;
  // Se a tela já tem o campo #presObs, usamos o dela; senão, um escondido.
  const existente = document.getElementById('presObs') as HTMLInputElement | null;
  const campo = existente || document.createElement('input');
  campo.value = obs;
  if (!existente) {
    campo.id = 'presObs';
    campo.type = 'hidden';
    document.body.appendChild(campo);
  }
  try {
    await confirmar(status);
  } finally {
    if (!existente) campo.remove();
  }
}

/** Importa a planilha (Excel/CSV) pelo fluxo antigo (lê, grava e avisa). */
export function importarPlanilhaDaEscala(campo: HTMLInputElement): void {
  appAntigo().importarEscala?.(campo);
}

/** ADM principal fora do "modo usuário" (vê as análises da escala). */
export function ehAdministradorPrincipal(): boolean {
  try {
    const app = appAntigo();
    const principal = app.ehPrincipal ? app.ehPrincipal() : !!app.ehAdmin?.();
    return principal && !app.modoUsuario?.();
  } catch {
    return false;
  }
}

/** Nome próprio bem escrito ("ANA PAULA" → "Ana Paula"), como o app antigo faz. */
export function formatarNomeProprio(nome: string): string {
  try {
    return appAntigo().capTitulo?.(nome) ?? nome;
  } catch {
    return nome;
  }
}

/* -------------------------------- Início -------------------------------- */

/**
 * A configuração da nuvem (APP_CFG, onde moram os setlists) já chegou? Na 1ª
 * abertura ela demora um pouco; o Início mostra "Atualizando…" enquanto isso.
 */
export function configuracaoCarregada(): boolean {
  try {
    if ((window as unknown as { __cfgOk?: unknown }).__cfgOk) return true;
    return typeof APP_CFG !== 'undefined' && !!APP_CFG && Object.keys(APP_CFG).length > 0;
  } catch {
    return false;
  }
}

/** Abre a música no leitor do app antigo (completo: tom, rolagem, culto, áudios…). */
export function abrirMusicaNoLeitor(id: string): void {
  appAntigo().abrirMusica?.(id);
}
