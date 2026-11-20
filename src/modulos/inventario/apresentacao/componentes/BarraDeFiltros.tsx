/** BARRA DE FILTROS — busca, categoria, estado e (para o ADM) os botões. */
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import type { FiltrosDoInventario } from '../../dominio/tipos';

interface PropriedadesDaBarraDeFiltros {
  filtros: FiltrosDoInventario;
  categorias: string[];
  estados: string[];
  podeCuidar: boolean;
  aoMudarFiltro: (campo: keyof FiltrosDoInventario, valor: string) => void;
  aoLimpar: () => void;
  aoNovoEquipamento: () => void;
  aoAbrirHistorico: () => void;
}

export function BarraDeFiltros(props: PropriedadesDaBarraDeFiltros) {
  const temFiltro = !!(props.filtros.busca || props.filtros.categoria || props.filtros.estado);

  return (
    <section className="ui-cartao inv-filtros">
      <label className="ui-campo">
        <span className="ui-campo__rotulo" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icone nome="lupa" tamanho={15} /> Buscar
        </span>
        <input
          id="inv-busca"
          className="ui-entrada"
          placeholder="Nome, marca, modelo, tipo, patrimônio, nº série..."
          value={props.filtros.busca}
          onChange={(e) => props.aoMudarFiltro('busca', e.target.value)}
        />
      </label>

      <div className="inv-filtros__menus">
        <select className="ui-entrada" aria-label="Categoria" value={props.filtros.categoria} onChange={(e) => props.aoMudarFiltro('categoria', e.target.value)}>
          <option value="">Todas as categorias</option>
          {props.categorias.map((categoria) => (
            <option key={categoria} value={categoria}>{categoria}</option>
          ))}
        </select>
        <select className="ui-entrada" aria-label="Estado" value={props.filtros.estado} onChange={(e) => props.aoMudarFiltro('estado', e.target.value)}>
          <option value="">Todos os estados</option>
          {props.estados.map((estado) => (
            <option key={estado} value={estado}>{estado}</option>
          ))}
        </select>
      </div>

      {temFiltro && (
        <Botao variante="secundario" icone="fechar" onClick={props.aoLimpar}>Limpar filtros</Botao>
      )}

      {props.podeCuidar && (
        <div className="inv-acoes">
          <Botao variante="marca" icone="mais" onClick={props.aoNovoEquipamento}>Novo equipamento</Botao>
          <Botao variante="secundario" icone="historico" onClick={props.aoAbrirHistorico}>Histórico</Botao>
        </div>
      )}
    </section>
  );
}
