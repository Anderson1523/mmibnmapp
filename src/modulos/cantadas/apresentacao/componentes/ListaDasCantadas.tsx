/** A lista do histórico: agrupada por data (recentes/antigas) ou plana. */
import { useMemo } from 'react';
import type { SeloDoTitulo } from '../../aplicacao/portas';
import type { Ordenacao, RegistroDerivado } from '../../dominio/tipos';
import { usarCantadas } from '../contexto';
import { ItemDaCantada } from './ItemDaCantada';

interface Propriedades {
  registros: RegistroDerivado[];
  ordem: Ordenacao;
  aoAbrir: (derivado: RegistroDerivado) => void;
  aoVerEstatisticas: (derivado: RegistroDerivado) => void;
}

export function ListaDasCantadas({ registros, ordem, aoAbrir, aoVerEstatisticas }: Propriedades) {
  const casos = usarCantadas();
  const agrupado = ordem === 'recentes' || ordem === 'antigas';

  // Classifica cada título (cifra/hino) uma vez por lista visível.
  const selos = useMemo(() => {
    const mapa = new Map<string, SeloDoTitulo>();
    for (const item of registros) {
      if (!mapa.has(item.registro.m)) mapa.set(item.registro.m, casos.classificarTitulo(item.registro.m));
    }
    return mapa;
  }, [registros, casos]);

  if (!registros.length) {
    return <p className="ui-vazio">🎶 Nenhuma música com esses filtros.</p>;
  }

  if (!agrupado) {
    return (
      <ul className="ct-lista">
        {registros.map((derivado) => (
          <ItemDaCantada
            key={`${derivado.indice}`}
            derivado={derivado}
            selo={selos.get(derivado.registro.m) ?? ''}
            mostrarMeta
            aoAbrir={() => aoAbrir(derivado)}
            aoVerEstatisticas={() => aoVerEstatisticas(derivado)}
          />
        ))}
      </ul>
    );
  }

  // Agrupado: um cabeçalho por data+evento.
  const blocos: { chave: string; derivado: RegistroDerivado; itens: RegistroDerivado[] }[] = [];
  for (const item of registros) {
    const chave = `${item.data}|${item.registro.e}`;
    const ultimo = blocos[blocos.length - 1];
    if (ultimo && ultimo.chave === chave) ultimo.itens.push(item);
    else blocos.push({ chave, derivado: item, itens: [item] });
  }

  return (
    <div>
      {blocos.map((bloco) => (
        <div key={bloco.chave}>
          <div className="ct-grupo">
            <b>📅 {bloco.derivado.data}</b>
            {bloco.derivado.dia && <span style={{ background: 'none', padding: 0 }}>· {bloco.derivado.dia}</span>}
            <span>{bloco.derivado.culto}{bloco.derivado.evento !== 'Culto regular' && ` · ${bloco.derivado.evento}`}</span>
          </div>
          <ul className="ct-lista">
            {bloco.itens.map((derivado) => (
              <ItemDaCantada
                key={`${derivado.indice}`}
                derivado={derivado}
                selo={selos.get(derivado.registro.m) ?? ''}
                mostrarMeta={false}
                aoAbrir={() => aoAbrir(derivado)}
                aoVerEstatisticas={() => aoVerEstatisticas(derivado)}
              />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
