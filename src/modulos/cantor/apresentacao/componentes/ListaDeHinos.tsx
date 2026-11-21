/** Lista de hinos (resultado da busca), com estrela de favorito. */
import type { ResultadoDaBusca } from '../../dominio/busca';
import { letraLimpa } from '../../dominio/busca';
import { hinoFoiEditado, linhaParaMostrar, type EdicoesDoCantor } from '../../dominio/edicoes';
import type { Hino } from '../../dominio/tipos';

interface Propriedades {
  resultado: ResultadoDaBusca;
  favoritos: Set<number>;
  edicoes: EdicoesDoCantor;
  ehAdmin: boolean;
  aoAbrir: (numero: number) => void;
  aoFavoritar: (numero: number) => void;
}

function Item({ hino, favorito, edicoes, ehAdmin, aoAbrir, aoFavoritar }: {
  hino: Hino;
  favorito: boolean;
  edicoes: EdicoesDoCantor;
  ehAdmin: boolean;
  aoAbrir: (n: number) => void;
  aoFavoritar: (n: number) => void;
}) {
  const primeiraLinha = letraLimpa(linhaParaMostrar(hino, 0, 0, edicoes));
  return (
    <li>
      <a href="#" onClick={(e) => { e.preventDefault(); aoAbrir(hino.n); }}>
        <span className="num">{hino.n}</span>
        <span>
          <span className="tt">
            {hino.titulo}
            {ehAdmin && hinoFoiEditado(hino.n, edicoes) && <span className="ed-mark">editado</span>}
          </span>
          <span className="fl">{primeiraLinha}</span>
        </span>
      </a>
      <button
        className="cc-favstar"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          aoFavoritar(hino.n);
        }}
        aria-label="Favoritar"
      >
        {favorito ? '★' : '☆'}
      </button>
    </li>
  );
}

export function ListaDeHinos({ resultado, favoritos, edicoes, ehAdmin, aoAbrir, aoFavoritar }: Propriedades) {
  if (!resultado.titulo.length && !resultado.letra.length) {
    return <p className="cc-empty">Nenhum hino encontrado.</p>;
  }
  const propsItem = { edicoes, ehAdmin, aoAbrir, aoFavoritar };
  return (
    <>
      {resultado.titulo.length > 0 && (
        <ul className="cc-list">
          {resultado.titulo.map((hino) => (
            <Item key={hino.n} hino={hino} favorito={favoritos.has(hino.n)} {...propsItem} />
          ))}
        </ul>
      )}
      {resultado.letra.length > 0 && (
        <>
          <p className="cc-sec">Encontrado na letra</p>
          <ul className="cc-list">
            {resultado.letra.map((hino) => (
              <Item key={hino.n} hino={hino} favorito={favoritos.has(hino.n)} {...propsItem} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
