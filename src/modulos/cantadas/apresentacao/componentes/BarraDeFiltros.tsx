/** Busca, filtro A–Z, ordenação e os filtros avançados do histórico. */
import { useMemo, useState } from 'react';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { filtrosAtivos, opcoesDoCampo, type CampoDeFiltro } from '../../dominio/registro';
import { nomeDoMes } from '../../dominio/texto';
import type { FiltrosDasCantadas, Ordenacao, RegistroDerivado } from '../../dominio/tipos';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

const ORDENS: { valor: Ordenacao; rotulo: string }[] = [
  { valor: 'recentes', rotulo: '⬇ Decrescente (mais novas)' },
  { valor: 'antigas', rotulo: '⬆ Crescente (mais antigas)' },
  { valor: 'az', rotulo: '🔤 A–Z' },
  { valor: 'mais', rotulo: '🔥 Mais cantadas' },
];

interface Propriedades {
  filtros: FiltrosDasCantadas;
  derivados: RegistroDerivado[];
  ehAdmin: boolean;
  aoMudar: (campo: keyof FiltrosDasCantadas, valor: string) => void;
  aoLimpar: () => void;
  aoExportar: () => void;
}

/** Um <select> de filtro com as opções contadas. */
function SelectDeFiltro({
  valor, campo, rotulo, derivados, aoMudar, ordenar, formatar,
}: {
  valor: string;
  campo: CampoDeFiltro;
  rotulo: string;
  derivados: RegistroDerivado[];
  aoMudar: (v: string) => void;
  ordenar?: (a: string, b: string) => number;
  formatar?: (v: string) => string;
}) {
  const opcoes = useMemo(() => opcoesDoCampo(derivados, campo, ordenar), [derivados, campo, ordenar]);
  return (
    <label>
      {rotulo}
      <select className="ui-entrada" value={valor} onChange={(e) => aoMudar(e.target.value)}>
        <option value="">Todos</option>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>{(formatar ? formatar(o.valor) : o.valor)} ({o.contagem})</option>
        ))}
      </select>
    </label>
  );
}

export function BarraDeFiltros({ filtros, derivados, ehAdmin, aoMudar, aoLimpar, aoExportar }: Propriedades) {
  const ativos = filtrosAtivos(filtros);
  const [avancadoAberto, setAvancadoAberto] = useState(ativos > 0);

  const letrasPresentes = useMemo(() => new Set(derivados.map((x) => x.letra)), [derivados]);
  const porAnoDesc = (a: string, b: string) => b.localeCompare(a);
  const datas = useMemo(() => {
    const visiveis = derivados.filter((x) => (!filtros.mes || x.mes === filtros.mes) && (!filtros.ano || x.ano === filtros.ano));
    return [...new Set(visiveis.map((x) => x.data))].sort((a, b) => {
      const chave = (s: string) => s.split('/').reverse().join('');
      return chave(b).localeCompare(chave(a));
    });
  }, [derivados, filtros.mes, filtros.ano]);

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <input
        className="ui-entrada"
        type="search"
        placeholder="🔎 Buscar música, artista, culto ou data…"
        value={filtros.busca}
        onChange={(e) => aoMudar('busca', e.target.value)}
      />

      <div className="ct-az">
        <button type="button" className={filtros.letra ? '' : 'ativo'} onClick={() => aoMudar('letra', '')}>Todas</button>
        {LETRAS.map((letra) => (
          <button
            key={letra}
            type="button"
            className={filtros.letra === letra ? 'ativo' : ''}
            disabled={!letrasPresentes.has(letra)}
            onClick={() => aoMudar('letra', letra)}
          >
            {letra}
          </button>
        ))}
      </div>

      <div className="ct-linha">
        <Botao variante="secundario" onClick={() => setAvancadoAberto((v) => !v)}>⚙️ Filtros{ativos ? ` (${ativos})` : ''}</Botao>
        <select className="ui-entrada" value={filtros.ordem} onChange={(e) => aoMudar('ordem', e.target.value)}>
          {ORDENS.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
        </select>
        {ativos > 0 && <Botao variante="secundario" onClick={aoLimpar}>✕ Limpar</Botao>}
        {ehAdmin && <Botao variante="secundario" icone="baixar" onClick={aoExportar}>CSV</Botao>}
      </div>

      {avancadoAberto && (
        <div className="ct-avancado">
          <SelectDeFiltro campo="artista" rotulo="🎤 Cantor / artista" valor={filtros.artista} derivados={derivados} aoMudar={(v) => aoMudar('artista', v)} />
          <SelectDeFiltro campo="ano" rotulo="📅 Ano" valor={filtros.ano} derivados={derivados} aoMudar={(v) => aoMudar('ano', v)} ordenar={porAnoDesc} />
          <SelectDeFiltro campo="culto" rotulo="⛪ Culto" valor={filtros.culto} derivados={derivados} aoMudar={(v) => aoMudar('culto', v)} />
          <SelectDeFiltro campo="evento" rotulo="🎪 Evento" valor={filtros.evento} derivados={derivados} aoMudar={(v) => aoMudar('evento', v)} />
          <SelectDeFiltro campo="mes" rotulo="📆 Mês" valor={filtros.mes} derivados={derivados} aoMudar={(v) => aoMudar('mes', v)} ordenar={porAnoDesc} formatar={nomeDoMes} />
          <label>
            📅 Data
            <select className="ui-entrada" value={filtros.data} onChange={(e) => aoMudar('data', e.target.value)}>
              <option value="">Todas</option>
              {datas.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <SelectDeFiltro campo="dia" rotulo="🗓️ Dia da semana" valor={filtros.dia} derivados={derivados} aoMudar={(v) => aoMudar('dia', v)} />
          <SelectDeFiltro campo="tema" rotulo="🏷️ Coleção / tema" valor={filtros.tema} derivados={derivados} aoMudar={(v) => aoMudar('tema', v)} />
        </div>
      )}
    </div>
  );
}
