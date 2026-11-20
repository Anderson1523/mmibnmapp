/**
 * CONTROLE SEGMENTADO — abas lado a lado, uma selecionada por vez.
 *   <ControleSegmentado opcoes={[{ valor: 'a', rotulo: 'A' }]} selecionado="a" aoEscolher={...} />
 */
export interface OpcaoDoSegmento<T extends string> {
  valor: T;
  rotulo: string;
  /** Número pequeno ao lado do nome (ex.: pendentes). Zero não aparece. */
  contador?: number;
}

interface PropriedadesDoControleSegmentado<T extends string> {
  opcoes: OpcaoDoSegmento<T>[];
  selecionado: T;
  aoEscolher: (valor: T) => void;
  rotulo: string;
}

export function ControleSegmentado<T extends string>({ opcoes, selecionado, aoEscolher, rotulo }: PropriedadesDoControleSegmentado<T>) {
  return (
    <div className="ui-segmentos" role="tablist" aria-label={rotulo}>
      {opcoes.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          role="tab"
          aria-selected={opcao.valor === selecionado}
          className="ui-segmentos__opcao"
          onClick={() => aoEscolher(opcao.valor)}
        >
          {opcao.rotulo}
          {!!opcao.contador && <span className="ui-segmentos__contador">{opcao.contador}</span>}
        </button>
      ))}
    </div>
  );
}
