/** Lista de hinos do HCC (resultado da busca), com favoritar. */
import { ehLinhaDeAcordes } from '../../dominio/cifraTexto';
import { primeiraLinha, type ResultadoDaBusca } from '../../dominio/busca';
import type { HinoHcc } from '../../dominio/tipos';

function resumo(hino: HinoHcc): string {
  if (hino.texto) return primeiraLinha(hino.texto, ehLinhaDeAcordes).slice(0, 60);
  return hino.site ? '📄 cifragem em PDF na Coletânea' : '';
}

function Item({ hino, favoritado, aoAbrir, aoFavoritar }: { hino: HinoHcc; favoritado: boolean; aoAbrir: (n: number) => void; aoFavoritar: (n: number) => void }) {
  return (
    <li>
      <a href="#" onClick={(e) => { e.preventDefault(); aoAbrir(hino.n); }}>
        <span className="num">{hino.n}</span>
        <span>
          <span className="tt">{hino.titulo}</span>
          <span className="fl">{resumo(hino)}</span>
        </span>
      </a>
      <button className={`cc-favstar${favoritado ? ' on' : ''}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); aoFavoritar(hino.n); }} aria-label="Favoritar">
        {favoritado ? '★' : '☆'}
      </button>
    </li>
  );
}

export function ListaHcc({ resultado, favoritos, aoAbrir, aoFavoritar }: { resultado: ResultadoDaBusca; favoritos: Set<number>; aoAbrir: (n: number) => void; aoFavoritar: (n: number) => void }) {
  if (!resultado.titulo.length && !resultado.letra.length) {
    return <div className="cc-empty">Nenhum hino encontrado.</div>;
  }
  return (
    <>
      {resultado.titulo.length > 0 && (
        <ul className="cc-list">
          {resultado.titulo.map((h) => <Item key={h.n} hino={h} favoritado={favoritos.has(h.n)} aoAbrir={aoAbrir} aoFavoritar={aoFavoritar} />)}
        </ul>
      )}
      {resultado.letra.length > 0 && (
        <>
          <p className="cc-sec">Encontrado na letra</p>
          <ul className="cc-list">
            {resultado.letra.map((h) => <Item key={h.n} hino={h} favoritado={favoritos.has(h.n)} aoAbrir={aoAbrir} aoFavoritar={aoFavoritar} />)}
          </ul>
        </>
      )}
    </>
  );
}
