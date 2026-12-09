/**
 * MÓDULO MÚSICA — leitor da música do cadastro.
 * Registra a rota 'musica' e faz com que qualquer abrirMusica(id, aba) do app
 * antigo (listas, Favoritos, SETLIST, notificações, ao vivo) abra o leitor
 * React. A lista de Músicas e o editor de cifra (ADM) seguem no legado por ora.
 */
import { irParaPagina } from '@/ponte/appAntigo';
import { registrarTela } from '@/ponte/registrarTela';
import type { AbaDaMusica } from './dominio/tipos';
import { TelaMusica } from './apresentacao/TelaMusica';
import { abrirMusicaReact } from './apresentacao/musicaAberta';
import { montarMusica } from './montagem';

export function iniciarModuloMusica(): void {
  const casosDeUso = montarMusica();
  registrarTela('musica', () => <TelaMusica casosDeUso={casosDeUso} aoVoltar={() => irParaPagina('musicas')} />);

  (window as unknown as { abrirMusica?: (id: string, aba?: string) => void }).abrirMusica = (id, aba) => {
    abrirMusicaReact(id, (aba as AbaDaMusica) || 'cifra');
    irParaPagina('musica');
  };
}
