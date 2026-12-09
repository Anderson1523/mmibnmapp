/**
 * MÓDULO MÚSICA — músicas do cadastro.
 * Registra as rotas 'musicas' (lista) e 'favoritos' (músicas + hinos com ★).
 * Tocar numa música abre o LEITOR DO APP ANTIGO: ele ainda tem recursos que
 * o leitor React (apresentacao/TelaMusica.tsx, pronto mas desligado) não tem
 * — tom/transposição e tom do culto, rolagem automática, navegação ◀▶ do
 * culto, gestão de áudios e letra (ADM), Cifra em PDF. Ver o plano.
 */
import { abrirMusicaNoLeitor, definirListaDeMusicasAberta } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import { TelaFavoritos } from './apresentacao/TelaFavoritos';
import { TelaListaMusicas } from './apresentacao/TelaListaMusicas';
import { montarMusica } from './montagem';

type ListaDeMusicas = 'musicas' | 'favoritos';

export function iniciarModuloMusica(): void {
  const casosDeUso = montarMusica();

  function telaDeLista(lista: ListaDeMusicas, Tela: typeof TelaListaMusicas) {
    return () => {
      // O leitor antigo usa isto para o "← Voltar" e depois de excluir.
      definirListaDeMusicasAberta(lista);
      return <Tela casosDeUso={casosDeUso} aoAbrir={abrirMusicaNoLeitor} />;
    };
  }

  registrarTela('musicas', telaDeLista('musicas', TelaListaMusicas));
  registrarTela('favoritos', telaDeLista('favoritos', TelaFavoritos));
}
