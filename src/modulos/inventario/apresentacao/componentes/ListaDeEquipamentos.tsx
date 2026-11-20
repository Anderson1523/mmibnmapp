/** LISTA DE EQUIPAMENTOS — cada item abre o detalhe ao tocar. */
import { Icone } from '@/compartilhado/apresentacao/componentes/Icone';
import { enderecoDaMiniatura } from '../enderecoDaFoto';
import type { Equipamento } from '../../dominio/tipos';
import { SeloDoEstado } from './SeloDoEstado';

interface PropriedadesDaListaDeEquipamentos {
  equipamentos: Equipamento[];
  temAlgumCadastrado: boolean;
  podeCuidar: boolean;
  aoAbrirDetalhe: (equipamento: Equipamento) => void;
}

export function ListaDeEquipamentos({ equipamentos, temAlgumCadastrado, podeCuidar, aoAbrirDetalhe }: PropriedadesDaListaDeEquipamentos) {
  if (!equipamentos.length) {
    return (
      <section className="ui-cartao">
        <p className="ui-vazio">
          {temAlgumCadastrado
            ? 'Nada encontrado com esses filtros.'
            : `Nenhum equipamento cadastrado ainda.${podeCuidar ? ' Toque em "Novo equipamento".' : ''}`}
        </p>
      </section>
    );
  }

  return (
    <ul className="inv-lista">
      {equipamentos.map((equipamento) => {
        const miniatura = enderecoDaMiniatura(equipamento.foto_url);
        const subtitulo = [equipamento.categoria, equipamento.tipo].filter(Boolean).join(' · ') || '—';
        return (
          <li key={equipamento.id}>
            <button type="button" className="inv-item" onClick={() => aoAbrirDetalhe(equipamento)}>
              {miniatura ? (
                <img className="inv-item__foto" src={miniatura} alt="" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
              ) : (
                <span className="inv-item__foto"><Icone nome="pacote" /></span>
              )}
              <span className="inv-item__texto">
                <span className="inv-item__nome">{equipamento.nome}</span>
                <span className="inv-item__sub">{subtitulo}</span>
              </span>
              <span className="inv-item__lado">
                <SeloDoEstado estado={equipamento.estado} />
                {equipamento.quantidade != null && <span className="inv-item__qtd">{equipamento.quantidade} un.</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
