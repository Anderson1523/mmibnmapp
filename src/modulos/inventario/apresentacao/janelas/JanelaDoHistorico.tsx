/** JANELA DO HISTÓRICO — últimas alterações do inventário (só ADM). */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { formatarDataHora } from '@/compartilhado/dominio/formatacao';
import type { MovimentacaoDoLog } from '../../dominio/tipos';

const ICONE_DA_ACAO: Record<string, string> = { criou: '＋', editou: '✎', apagou: '🗑' };

export function JanelaDoHistorico({ log, aoFechar }: { log: MovimentacaoDoLog[]; aoFechar: () => void }) {
  return (
    <Janela titulo="Histórico de alterações" aoFechar={aoFechar} botoes={<Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>}>
      {log.length === 0 ? (
        <p className="ui-vazio">Nenhuma movimentação registrada.</p>
      ) : (
        <ul className="inv-log">
          {log.map((movimentacao) => (
            <li className="inv-log__item" key={movimentacao.id}>
              <span>
                <b>{ICONE_DA_ACAO[movimentacao.acao] ?? '•'} {movimentacao.acao}</b>
                {movimentacao.item_nome ? ` — ${movimentacao.item_nome}` : ''}
              </span>
              <span className="inv-log__quando">
                {formatarDataHora(movimentacao.quando)} • {movimentacao.autor || '—'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Janela>
  );
}
