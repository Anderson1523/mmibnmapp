/** Tempo real: avisa quando o inventário muda no banco. */
import { obterClienteSupabase } from '@/ponte/appAntigo';
import type { VigiaDeMudancas } from '../../aplicacao/portas';
import { TABELA_INVENTARIO } from './comum';

let numeroDoCanal = 0;

export const vigiaDeMudancas: VigiaDeMudancas = (aoMudar) => {
  const cliente = obterClienteSupabase();
  numeroDoCanal += 1;
  const canal = cliente
    .channel(`inventario-react-${numeroDoCanal}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABELA_INVENTARIO }, aoMudar)
    .subscribe();
  return () => {
    cliente.removeChannel(canal);
  };
};
