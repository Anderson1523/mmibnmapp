/**
 * MINHAS DOAÇÕES — o que o próprio membro doou.
 * (O banco já filtra: cada membro só recebe as doações dele.)
 */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { formatarDataHora, formatarReais } from '@/compartilhado/dominio/formatacao';
import type { Doacao } from '../../dominio/tipos';
import { CartaoDeLista } from './CartaoDeLista';
import { SeloDaDoacao } from './SeloDaDoacao';

interface PropriedadesDaListaDeMinhasDoacoes {
  doacoes: Doacao[];
  aoVerComprovante: (endereco: string) => void;
  aoAnexarComprovante: (doacao: Doacao) => void;
  aoCancelar: (doacao: Doacao) => void;
}

export function ListaDeMinhasDoacoes({ doacoes, aoVerComprovante, aoAnexarComprovante, aoCancelar }: PropriedadesDaListaDeMinhasDoacoes) {
  return (
    <CartaoDeLista titulo="Minhas doações" quantidade={doacoes.length} textoQuandoVazio="Você ainda não registrou doações. Toque em Fazer uma doação.">
      {doacoes.map((doacao) => (
        <li className="fin-item" key={doacao.id}>
          <span className="fin-item__icone fin-item__icone--doacao">
            <Icone nome="presente" />
          </span>
          <div className="fin-item__texto">
            <span className="fin-item__titulo">{formatarReais(doacao.valor)}</span>
            <span className="fin-item__detalhe">
              <SeloDaDoacao situacao={doacao.status} paraODoador />
              <span>{formatarDataHora(doacao.criado_em)}</span>
              {doacao.comprovante_url && (
                <button className="ui-link" onClick={() => aoVerComprovante(doacao.comprovante_url!)}>comprovante</button>
              )}
            </span>
          </div>
          {doacao.status === 'pendente' ? (
            <div className="fin-item__lado">
              {!doacao.comprovante_url && (
                <Botao variante="marca" icone="camera" onClick={() => aoAnexarComprovante(doacao)}>Anexar</Botao>
              )}
              <button className="ui-link" onClick={() => aoCancelar(doacao)}>Cancelar</button>
            </div>
          ) : (
            <span />
          )}
        </li>
      ))}
    </CartaoDeLista>
  );
}
