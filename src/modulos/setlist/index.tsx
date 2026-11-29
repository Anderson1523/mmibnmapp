/**
 * MÓDULO SETLIST DO CULTO (leitor) — ponto de entrada.
 * Registra a tela `playlist` em React (lista de setlists + detalhe dos eventos).
 * O editor de setlist (ADM) e a gravação no histórico continuam no app antigo.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaSetlist } from './apresentacao/TelaSetlist';
import { montarSetlist } from './montagem';

export function iniciarModuloSetlist(): void {
  const casos = montarSetlist();
  registrarTela('playlist', () => <TelaSetlist casos={casos} />);
}
