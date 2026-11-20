/** Tempo real: avisa quando lançamentos ou doações mudam no banco. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { VigiaDeMudancas } from '../../aplicacao/portas';
import { TABELA_DOACOES, TABELA_LANCAMENTOS } from './comum';

let numeroDoCanal = 0;

export const vigiaDeMudancas: VigiaDeMudancas = (aoMudar) => {
  const cliente = obterClienteSupabase();
  numeroDoCanal += 1;
  const canal = cliente
    .channel(`financeiro-react-${numeroDoCanal}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABELA_LANCAMENTOS }, aoMudar)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABELA_DOACOES }, aoMudar)
    .subscribe();
  return () => {
    cliente.removeChannel(canal);
  };
};
