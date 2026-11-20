/**
 * SELO DA DOAÇÃO — "confirmada", "pendente" ou "recusada".
 * O texto muda um pouco para o próprio doador (ex.: "aguardando confirmação").
 */
import { Selo, type TomDoSelo } from '@/compartilhado/apresentacao/componentes/Selo';
import type { SituacaoDaDoacao } from '../../dominio/tipos';

const TEXTOS_PARA_O_ADM: Record<SituacaoDaDoacao, string> = {
  confirmada: 'confirmada',
  rejeitada: 'rejeitada',
  pendente: 'pendente',
};

const TEXTOS_PARA_O_DOADOR: Record<SituacaoDaDoacao, string> = {
  confirmada: 'confirmada',
  rejeitada: 'não localizada',
  pendente: 'aguardando confirmação',
};

const TONS: Record<SituacaoDaDoacao, TomDoSelo> = {
  confirmada: 'positivo',
  rejeitada: 'negativo',
  pendente: 'pendente',
};

export function SeloDaDoacao({ situacao, paraODoador = false }: { situacao: SituacaoDaDoacao; paraODoador?: boolean }) {
  const textos = paraODoador ? TEXTOS_PARA_O_DOADOR : TEXTOS_PARA_O_ADM;
  return <Selo tom={TONS[situacao] ?? 'pendente'}>{textos[situacao] ?? textos.pendente}</Selo>;
}
