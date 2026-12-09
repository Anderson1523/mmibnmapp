/**
 * MÓDULO MÚSICA — músicas do cadastro.
 * Registra as rotas 'musicas' (lista), 'favoritos' (músicas + hinos com ★)
 * e 'musica' (leitor), e faz com que qualquer abrirMusica(id, aba) do app
 * antigo (SETLIST, notificações, ao vivo…) abra o leitor React.
 * O editor de cifra e as janelas de ADM seguem no legado por ora.
 */
import { definirListaDeMusicasAberta, irParaPagina } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import type { AbaDaMusica } from './dominio/tipos';
import { TelaFavoritos } from './apresentacao/TelaFavoritos';
import { TelaListaMusicas } from './apresentacao/TelaListaMusicas';
import { TelaMusica } from './apresentacao/TelaMusica';
import { abrirMusicaReact } from './apresentacao/musicaAberta';
import { montarMusica } from './montagem';

type ListaDeMusicas = 'musicas' | 'favoritos';

export function iniciarModuloMusica(): void {
  const casosDeUso = montarMusica();
  // O "← Voltar" do leitor volta para a lista de onde a pessoa veio.
  let ultimaLista: ListaDeMusicas = 'musicas';

  function abrirMusica(id: string, aba?: string): void {
    abrirMusicaReact(id, (aba as AbaDaMusica) || 'cifra');
    irParaPagina('musica');
  }

  function telaDeLista(lista: ListaDeMusicas, Tela: typeof TelaListaMusicas) {
    return () => {
      ultimaLista = lista;
      definirListaDeMusicasAberta(lista);
      return <Tela casosDeUso={casosDeUso} aoAbrir={(id) => abrirMusica(id)} />;
    };
  }

  registrarTela('musicas', telaDeLista('musicas', TelaListaMusicas), { secao: 'musicas' });
  registrarTela('favoritos', telaDeLista('favoritos', TelaFavoritos));
  registrarTela('musica', () => <TelaMusica casosDeUso={casosDeUso} aoVoltar={() => irParaPagina(ultimaLista)} />);

  (window as unknown as { abrirMusica?: typeof abrirMusica }).abrirMusica = abrirMusica;
}
