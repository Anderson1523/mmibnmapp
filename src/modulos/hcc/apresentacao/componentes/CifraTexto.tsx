/**
 * Desenha a cifra em texto do HCC: seções, linhas de acordes (clicáveis) e
 * letra, preservando o alinhamento. Equivale ao htmlTextoCifra do app antigo,
 * mas em JSX (sem innerHTML) e com os acordes abrindo a janela VARIAR.
 */
import { Fragment } from 'react';
import { usarAcordes } from '@/modulos/acordes/apresentacao/contexto';
import { analisarCifra, type LinhaDaCifra } from '../../dominio/cifraTexto';

function LinhaDeAcordes({ linha }: { linha: Extract<LinhaDaCifra, { tipo: 'acordes' }> }) {
  const { abrirAcorde } = usarAcordes();
  return (
    <span className="cf-ch">
      {linha.rotulo && <span className="cf-lb">{linha.rotulo}</span>}
      {linha.pedacos.map((p, i) =>
        p.tipo === 'acorde' ? (
          <Fragment key={i}>
            {p.antes}
            <span className="cf-ac" onClick={() => abrirAcorde(p.valor)}>{p.valor}</span>
            {p.depois}
          </Fragment>
        ) : (
          <Fragment key={i}>{p.valor}</Fragment>
        ),
      )}
    </span>
  );
}

export function CifraTexto({ texto, mostrarCifras, tamanhoDaLetra }: { texto: string; mostrarCifras: boolean; tamanhoDaLetra: number }) {
  const linhas = analisarCifra(texto, mostrarCifras);
  return (
    <div className="cc-song" style={{ ['--cc-fs' as string]: `${tamanhoDaLetra}px` }}>
      <div className="cc-tx">
        {linhas.map((linha, i) => (
          <Fragment key={i}>
            {linha.tipo === 'secao' ? (
              <span className="cf-sec">{linha.valor}</span>
            ) : linha.tipo === 'acordes' ? (
              <LinhaDeAcordes linha={linha} />
            ) : (
              linha.valor
            )}
            {'\n'}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
