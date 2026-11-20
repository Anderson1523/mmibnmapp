/**
 * DOAÇÕES RECEBIDAS — visão do ADM financeiro.
 * Confirmar, recusar ou excluir cada doação.
 */
import { BotaoIcone } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { formatarDataHora, formatarReais } from '@/compartilhado/dominio/formatacao';
import type { Doacao } from '../../dominio/tipos';
import { CartaoDeLista } from './CartaoDeLista';
import { SeloDaDoacao } from './SeloDaDoacao';

interface PropriedadesDaListaDeDoacoesRecebidas {
  doacoes: Doacao[];
  aoVerComprovante: (endereco: string) => void;
  aoConfirmar: (doacao: Doacao) => void;
  aoRecusar: (doacao: Doacao) => void;
  aoExcluir: (doacao: Doacao) => void;
}

export function ListaDeDoacoesRecebidas({ doacoes, aoVerComprovante, aoConfirmar, aoRecusar, aoExcluir }: PropriedadesDaListaDeDoacoesRecebidas) {
  return (
    <CartaoDeLista titulo="Doações recebidas" quantidade={doacoes.length} textoQuandoVazio="Nenhuma doação recebida ainda.">
      {doacoes.map((doacao) => (
        <li className="fin-item" key={doacao.id}>
          <span className="fin-item__icone fin-item__icone--doacao">
            <Icone nome="presente" />
          </span>
          <div className="fin-item__texto">
            <span className="fin-item__titulo">{doacao.nome || 'Membro'}</span>
            <span className="fin-item__detalhe">
              <SeloDaDoacao situacao={doacao.status} />
              <span>{formatarDataHora(doacao.criado_em)}</span>
              {doacao.comprovante_url && (
                <button className="ui-link" onClick={() => aoVerComprovante(doacao.comprovante_url!)}>comprovante</button>
              )}
            </span>
          </div>
          <div className="fin-item__lado">
            <span className="fin-item__valor">{formatarReais(doacao.valor)}</span>
            <span className="fin-item__acoes">
              {doacao.status === 'pendente' && (
                <>
                  <BotaoIcone icone="check" rotulo="Confirmar recebimento" tom="positivo" onClick={() => aoConfirmar(doacao)} />
                  <BotaoIcone icone="fechar" rotulo="Não recebida" onClick={() => aoRecusar(doacao)} />
                </>
              )}
              <BotaoIcone icone="lixeira" rotulo="Excluir" tom="negativo" onClick={() => aoExcluir(doacao)} />
            </span>
          </div>
        </li>
      ))}
    </CartaoDeLista>
  );
}
