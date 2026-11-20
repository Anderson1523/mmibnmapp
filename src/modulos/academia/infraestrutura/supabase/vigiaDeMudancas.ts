/** Tempo real: avisa quando os materiais mudam no banco. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { VigiaDeMudancas } from '../../aplicacao/portas';

let numeroDoCanal = 0;

export const vigiaDeMudancas: VigiaDeMudancas = (aoMudar) => {
  const cliente = obterClienteSupabase();
  numeroDoCanal += 1;
  const canal = cliente
    .channel(`academia-react-${numeroDoCanal}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'materiais' }, aoMudar)
    .subscribe();
  return () => {
    cliente.removeChannel(canal);
  };
};
