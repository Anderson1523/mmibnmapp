/**
 * REGISTRAR UMA TELA REACT NO MENU DO APP ANTIGO
 * ----------------------------------------------------------------
 * O app antigo troca de página chamando go('nome'). Ele procura
 * ROTAS['nome'], chama a função e coloca o HTML devolvido na tela.
 *
 * registrarTela() coloca nessa tabela uma função que devolve uma <div>
 * vazia e, logo em seguida, desenha o componente React dentro dela.
 * Para o resto do app, nada muda: go('financeiro') continua funcionando.
 */
import type { ComponentType } from 'react';
import { StrictMode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { irParaPagina, marcarSecaoAberta, obterTabelaDeRotas } from './appAntigo';

interface TelaMontada {
  raiz: Root;
  caixa: HTMLElement;
}

let telaMontada: TelaMontada | null = null;

/** Desmonta a tela React anterior quando o app antigo troca de página. */
function desmontarTelaAnterior(): void {
  if (!telaMontada) return;
  telaMontada.raiz.unmount();
  telaMontada = null;
}

/** Observa o conteúdo: se a <div> da tela React sumiu, desmonta o React. */
function vigiarTrocaDePagina(): void {
  const conteudo = document.getElementById('content');
  if (!conteudo) return;
  new MutationObserver(() => {
    if (telaMontada && !telaMontada.caixa.isConnected) desmontarTelaAnterior();
  }).observe(conteudo, { childList: true });
}
vigiarTrocaDePagina();

/**
 * Seção de permissões de cada página — a mesma tabela (MAPA) do papeis.js.
 * O papeis.js marca a seção envolvendo as funções de ROTAS quando carrega;
 * como a tela React substitui a função depois, a marcação é refeita aqui.
 * Página fora da tabela = '' (sem seção), como no app antigo.
 */
const SECAO_DA_PAGINA: Record<string, string> = {
  playlist: 'playlist', musicas: 'musicas', favoritos: 'musicas', cifras: 'importar', telegram: 'importar',
  escala: 'escala', central: 'avisos', notificacoes: 'avisos', academia: 'academia', ensaios: 'ensaios',
  membros: 'membros', financeiro: 'financeiro', inventario: 'inventario', cantor: 'hinos', harpa: 'hinos',
  admin: '__principal',
};

export interface OpcoesDaTela {
  /** Nome da seção no sistema de permissões antigo (papeis.js). */
  secao?: string;
}

export function registrarTela(
  nomeDaPagina: string,
  Tela: ComponentType,
  opcoes: OpcoesDaTela = {},
): void {
  const rotas = obterTabelaDeRotas();
  if (!rotas) {
    console.warn(`[registrarTela] App antigo não encontrado; "${nomeDaPagina}" não foi registrada.`);
    return;
  }

  const idDaCaixa = `tela-react-${nomeDaPagina}`;

  rotas[nomeDaPagina] = () => {
    // Sempre marca (ou zera) a seção, como o papeis.js fazia em cada go().
    marcarSecaoAberta(opcoes.secao ?? SECAO_DA_PAGINA[nomeDaPagina] ?? '');
    // go() só coloca o HTML na tela depois que esta função termina;
    // por isso a montagem do React espera a "próxima microtarefa".
    queueMicrotask(() => {
      const caixa = document.getElementById(idDaCaixa);
      if (!caixa) return;
      desmontarTelaAnterior();
      const raiz = createRoot(caixa);
      raiz.render(
        <StrictMode>
          <Tela />
        </StrictMode>,
      );
      telaMontada = { raiz, caixa };
    });
    // A classe "tela-react" marca a subárvore React para que os "enfeites"
    // do app antigo (extras.js) não a decorem (checkboxes de seleção, etc.).
    return `<div id="${idDaCaixa}" class="tela-react"></div>`;
  };

  reabrirSeJaEstavaNaPagina(nomeDaPagina);
}

/**
 * O código React carrega um instante depois do app antigo. Se nesse meio
 * tempo o app já tentou abrir esta página (ex.: ao recarregar), ele mostrou
 * "Página não encontrada" — então abrimos de novo, agora com a tela certa.
 */
function reabrirSeJaEstavaNaPagina(nomeDaPagina: string): void {
  try {
    const sessao = JSON.parse(sessionStorage.getItem('ibnm_sess') || '{}') as { pag?: string };
    const naoEncontrada = /Página não encontrada/.test(document.getElementById('content')?.textContent || '');
    if (sessao.pag === nomeDaPagina && naoEncontrada) irParaPagina(nomeDaPagina);
  } catch {
    /* sem sessão guardada: nada a fazer */
  }
}
