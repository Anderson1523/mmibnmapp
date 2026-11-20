/** CARTÃO DE LISTA — moldura comum das listas (título, contagem, vazio). */
import type { ReactNode } from 'react';

interface PropriedadesDoCartaoDeLista {
  titulo: string;
  quantidade: number;
  textoQuandoVazio: string;
  children: ReactNode;
}

export function CartaoDeLista({ titulo, quantidade, textoQuandoVazio, children }: PropriedadesDoCartaoDeLista) {
  return (
    <section className="ui-cartao">
      <div className="fin-lista__cabecalho">
        <h2 className="fin-lista__titulo">{titulo}</h2>
        {quantidade > 0 && <span className="fin-lista__contagem">{quantidade} {quantidade === 1 ? 'item' : 'itens'}</span>}
      </div>
      {quantidade > 0 ? <ul className="fin-lista">{children}</ul> : <p className="ui-vazio">{textoQuandoVazio}</p>}
    </section>
  );
}
