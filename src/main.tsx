/**
 * PONTO DE ENTRADA DO CÓDIGO NOVO (React)
 * ----------------------------------------------------------------
 * Roda depois que todo o app antigo (public/legado/*.js) já carregou.
 * Cada módulo migrado é "ligado" aqui, um por linha.
 */
import { iniciarModuloFinanceiro } from './modulos/financeiro';
import { iniciarModuloInventario } from './modulos/inventario';
import { iniciarModuloAcademia } from './modulos/academia';
import { iniciarModuloEnsaios } from './modulos/ensaios';
import { iniciarModuloCantadas } from './modulos/cantadas';
import { iniciarModuloCantor } from './modulos/cantor';
import { iniciarModuloHarpa } from './modulos/harpa';
import { iniciarModuloHcc } from './modulos/hcc';
import { iniciarModuloSetlist } from './modulos/setlist';
import { iniciarModuloProjetor } from './modulos/projetor';
import { iniciarModuloPerfil } from './modulos/perfil';
import { iniciarModuloMusica } from './modulos/musica';
import { iniciarModuloEscala } from './modulos/escala';
import { iniciarModuloInicio } from './modulos/inicio';
import { Workbox } from 'workbox-window';

// Service worker (cache offline + Web Push), compilado por scripts/build-sw.mjs.
// Quando um deploy novo assume o controle, recarrega UMA vez para pegar a versão
// nova — mas não na primeira visita (quando ainda não havia SW controlando).
if ('serviceWorker' in navigator) {
  const jaControlado = !!navigator.serviceWorker.controller;
  const wb = new Workbox(`${import.meta.env.BASE_URL}sw.js`);
  wb.addEventListener('controlling', () => {
    if (jaControlado) window.location.reload();
  });
  void wb.register();
}

iniciarModuloFinanceiro();
iniciarModuloInventario();
iniciarModuloAcademia();
iniciarModuloEnsaios();
iniciarModuloCantadas();
// Cantor em React: leitor (lista, hino, cifra, transpor, rolagem, letra,
// favoritos) + painel "Acordes desta musica" (violao/piano) e audio em React,
// pelo modulo compartilhado modulos/acordes. Os enfeites do extras.js que
// decoravam o hino sao suprimidos na subarvore .tela-react. Acoes de ADM
// (editar cifra, ao vivo, setlist, "Cifra em PDF") ficam para o passo de ADM.
iniciarModuloCantor();
// Harpa Cristã: mesmo leitor do Cantor, parametrizado (hinário = configuração).
iniciarModuloHarpa();
// HCC (Hinário para o Culto Cristão): cifra em texto livre, lista do Supabase.
iniciarModuloHcc();
// Culto (leitor): a tela do SETLIST (ver lista e eventos) e o Modo Projetor.
// O editor/publicar do setlist e o tom do culto seguem no legado (fase de ADM).
iniciarModuloProjetor();
iniciarModuloSetlist();
// Perfil (Etapa 11 — casca): foto, dados/função, tamanho da letra, modo escuro,
// notificações e versão em React. A troca de senha abre a janela do app antigo
// (login/segurança seguem no legado até a casca inteira migrar).
iniciarModuloPerfil();
// Leitor de Música do cadastro: abrirMusica(id) passa a abrir o leitor React
// (cifra/letra/áudio, favoritos, zoom). A lista de Músicas e o editor (ADM)
// seguem no legado por ora.
iniciarModuloMusica();
// Escala do ministério: cartões/tabela, presença, confirmações e escala
// inteligente em React. Importar a planilha e confirmar presença usam o fluxo
// antigo (gravação + notificações).
iniciarModuloEscala();
// Início: setlist da semana, aniversariantes, atalhos, escala e próxima semana
// em React (reaproveita o cartão de eventos do SETLIST e o domínio da Escala).
iniciarModuloInicio();
