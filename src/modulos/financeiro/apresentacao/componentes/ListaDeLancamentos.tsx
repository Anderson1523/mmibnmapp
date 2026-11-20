/**
 * LISTA DE LANÇAMENTOS DO MÊS
 * Quem cuida do financeiro vê tudo e pode editar/apagar.
 * Os demais membros veem só as saídas.
 */
import { BotaoIcone } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { formatarDiaMes, formatarReais } from '@/compartilhado/dominio/formatacao';
import type { Lancamento } from '../../dominio/tipos';
import { CartaoDeLista } from './CartaoDeLista';

interface PropriedadesDaListaDeLancamentos {
  lancamentosDoMes: Lancamento[];
  podeCuidar: boolean;
  aoVerComprovante: (endereco: string) => void;
  aoEditar: (lancamento: Lancamento) => void;
  aoApagar: (lancamento: Lancamento) => void;
}

export function ListaDeLancamentos({ lancamentosDoMes, podeCuidar, aoVerComprovante, aoEditar, aoApagar }: PropriedadesDaListaDeLancamentos) {
  const visiveis = podeCuidar ? lancamentosDoMes : lancamentosDoMes.filter((lancamento) => lancamento.tipo === 'saida');

  return (
    <CartaoDeLista
      titulo={podeCuidar ? 'Lançamentos do mês' : 'Saídas do mês'}
      quantidade={visiveis.length}
      textoQuandoVazio={podeCuidar ? 'Nenhum lançamento neste mês ainda.' : 'Nenhuma saída neste mês.'}
    >
      {visiveis.map((lancamento) => {
        const ehEntrada = lancamento.tipo === 'entrada';
        const tipo = ehEntrada ? 'entrada' : 'saida';
        return (
          <li className="fin-item" key={lancamento.id}>
            <span className={`fin-item__icone fin-item__icone--${tipo}`}>
              <Icone nome={ehEntrada ? 'seta-cima' : 'seta-baixo'} />
            </span>
            <div className="fin-item__texto">
              <span className="fin-item__titulo">{lancamento.descricao}</span>
              <span className="fin-item__detalhe">
                <span>{formatarDiaMes(lancamento.data)}</span>
                {lancamento.criado_por_nome && <span>· {lancamento.criado_por_nome}</span>}
                {lancamento.anexo_url && (
                  <button className="ui-link" onClick={() => aoVerComprovante(lancamento.anexo_url!)}>ver comprovante</button>
                )}
              </span>
            </div>
            <div className="fin-item__lado">
              <span className={`fin-item__valor fin-item__valor--${tipo}`}>
                {ehEntrada ? '+' : '−'} {formatarReais(lancamento.valor)}
              </span>
              {podeCuidar && (
                <span className="fin-item__acoes">
                  <BotaoIcone icone="lapis" rotulo="Editar" onClick={() => aoEditar(lancamento)} />
                  <BotaoIcone icone="lixeira" rotulo="Excluir" tom="negativo" onClick={() => aoApagar(lancamento)} />
                </span>
              )}
            </div>
          </li>
        );
      })}
    </CartaoDeLista>
  );
}
