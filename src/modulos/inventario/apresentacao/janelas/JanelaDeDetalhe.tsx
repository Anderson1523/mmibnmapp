/** JANELA DE DETALHE — mostra tudo de um equipamento (e, para o ADM, editar/apagar). */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { formatarDataCompleta, formatarDataHora, formatarReais } from '@/compartilhado/dominio/formatacao';
import type { Equipamento } from '../../dominio/tipos';
import { enderecoDaMiniatura } from '../enderecoDaFoto';

interface PropriedadesDaJanelaDeDetalhe {
  equipamento: Equipamento;
  podeCuidar: boolean;
  aoFechar: () => void;
  aoEditar: () => void;
  aoApagar: () => void;
}

function montarLinhas(equipamento: Equipamento): [string, string][] {
  const valor = equipamento.valor == null ? '' : formatarReais(equipamento.valor);
  const cru: [string, string | number | null | undefined][] = [
    ['Categoria', equipamento.categoria],
    ['Tipo', equipamento.tipo],
    ['Marca', equipamento.marca],
    ['Modelo', equipamento.modelo],
    ['Quantidade', equipamento.quantidade],
    ['Cor', equipamento.cor],
    ['Nº de série', equipamento.serie],
    ['Patrimônio', equipamento.patrimonio],
    ['Estado', equipamento.estado],
    ['Local', equipamento.local],
    ['Valor', valor],
    ['Aquisição', formatarDataCompleta(equipamento.data_aquisicao)],
    ['Garantia até', formatarDataCompleta(equipamento.garantia_ate)],
    ['Observações', equipamento.obs],
    ['Cadastrado por', equipamento.criado_por_nome],
    ['Cadastrado em', equipamento.created_at ? formatarDataHora(equipamento.created_at) : ''],
  ];
  return cru
    .filter(([, valorCampo]) => valorCampo !== null && valorCampo !== undefined && valorCampo !== '')
    .map(([rotulo, valorCampo]) => [rotulo, String(valorCampo)]);
}

export function JanelaDeDetalhe({ equipamento, podeCuidar, aoFechar, aoEditar, aoApagar }: PropriedadesDaJanelaDeDetalhe) {
  const foto = enderecoDaMiniatura(equipamento.foto_url);

  return (
    <Janela
      titulo={equipamento.nome}
      aoFechar={aoFechar}
      botoes={
        podeCuidar ? (
          <>
            <Botao variante="secundario" icone="lapis" onClick={aoEditar}>Editar</Botao>
            <Botao variante="perigo" icone="lixeira" onClick={aoApagar}>Apagar</Botao>
          </>
        ) : (
          <Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>
        )
      }
    >
      <div className="inv-detalhe">
        {foto ? (
          <img className="inv-detalhe__foto" src={foto} alt={equipamento.nome} onError={(e) => (e.currentTarget.style.display = 'none')} />
        ) : (
          <div className="inv-detalhe__semfoto"><Icone nome="pacote" tamanho={40} /></div>
        )}
        <div className="inv-linhas">
          {montarLinhas(equipamento).map(([rotulo, valor]) => (
            <div className="inv-linha" key={rotulo}>
              <span className="inv-linha__rotulo">{rotulo}</span>
              <span className="inv-linha__valor">{valor}</span>
            </div>
          ))}
        </div>
      </div>
    </Janela>
  );
}
