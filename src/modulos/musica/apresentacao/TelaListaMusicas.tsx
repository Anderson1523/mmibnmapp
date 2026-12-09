/**
 * LISTA DE MÚSICAS DO CADASTRO (React)
 * Abas por origem, busca, temas, alfabeto, "Ver mais", estrela de favorito
 * e etiquetas (cifra · letra · áudio). Para o ADM: adicionar, títulos
 * parecidos, importar, buscar cifras e marcar várias para excluir — essas
 * ações abrem as janelas/fluxos do app antigo.
 * Reaproveita as classes visuais da casca (.mt-tabs, .alpha-bar, .song-row…).
 */
import { useMemo, useState } from 'react';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDaMusica } from '../aplicacao/casosDeUsoDaMusica';
import {
  ALFABETO,
  contarPorOrigem,
  contarSemCifra,
  etiquetasDe,
  filtrarMusicas,
  letrasComMusica,
  TAMANHO_DA_PAGINA,
  temasDe,
  type FiltrosDaLista,
  type OrigemDaMusica,
} from '../dominio/lista';
import type { MusicaDoCadastro } from '../dominio/tipos';
import { ProvedorDaMusica, usarMusica } from './contexto';
import { guardarFiltros, guardarLimite, lerFiltrosGuardados, lerLimiteGuardado } from './filtrosGuardados';
import './musica.css';

const ABAS_DE_ORIGEM: { id: OrigemDaMusica; nome: string }[] = [
  { id: 'todos', nome: 'Todos' },
  { id: 'culto', nome: 'Culto' },
  { id: 'telegram', nome: 'Telegram' },
];

/** Uma linha da lista: abre a música; a estrela marca/desmarca favorito. */
export function LinhaDaMusica({
  musica,
  favorita,
  aoAbrir,
  aoFavoritar,
  selecao,
}: {
  musica: MusicaDoCadastro;
  favorita: boolean;
  aoAbrir: () => void;
  aoFavoritar: () => void;
  /** Só para o ADM: caixa de marcar para excluir. */
  selecao?: { marcada: boolean; aoMarcar: (marcada: boolean) => void };
}) {
  const etiquetas = etiquetasDe(musica).join(' · ');
  return (
    <div className={`song-row${selecao ? ' mu-row' : ''}`} role="button" tabIndex={0} onClick={aoAbrir}>
      {selecao && (
        <input
          type="checkbox"
          className="mu-cb"
          aria-label="Selecionar"
          checked={selecao.marcada}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => selecao.aoMarcar(e.target.checked)}
        />
      )}
      <div className="s-ic">
        <i>🎵</i>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="s-nm">{musica.titulo}</div>
        <div className="s-ar">
          {musica.artista || ''}
          {musica.tema ? ` · 🏷️ ${musica.tema}` : ''}
          {etiquetas && <span className="sl-ok">{etiquetas}</span>}
        </div>
      </div>
      <span
        className={`star ${favorita ? 'on' : ''}`}
        role="button"
        aria-label={favorita ? 'Tirar dos favoritos' : 'Adicionar aos favoritos'}
        onClick={(e) => {
          e.stopPropagation();
          aoFavoritar();
        }}
      >
        ★
      </span>
    </div>
  );
}

function Conteudo({ aoAbrir }: { aoAbrir: (id: string) => void }) {
  const casos = usarMusica();
  const todas = useMemo(() => casos.listar(), [casos]);
  const [filtros, setFiltros] = useState<FiltrosDaLista>(lerFiltrosGuardados);
  const [limite, setLimiteNaTela] = useState(lerLimiteGuardado);
  const [favoritas, setFavoritas] = useState(() => new Set(todas.filter((m) => casos.ehFavorita(m.id)).map((m) => m.id)));
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set());
  const [excluindo, setExcluindo] = useState(false);

  const adm = casos.ehAdministrador();
  const podeImportar = casos.podeImportar();
  const podeExcluir = casos.podeExcluirVarias();

  // Guarda o "Ver mais" para a lista voltar igual depois de abrir uma música.
  function setLimite(novo: number | ((atual: number) => number)) {
    setLimiteNaTela((atual) => {
      const valor = typeof novo === 'function' ? novo(atual) : novo;
      guardarLimite(valor);
      return valor;
    });
  }

  function mudarFiltros(mudanca: Partial<FiltrosDaLista>) {
    const novos = { ...filtros, ...mudanca };
    setFiltros(novos);
    guardarFiltros(novos);
    setLimite(TAMANHO_DA_PAGINA);
  }

  // Contagens, temas e letras olham o cadastro inteiro (como no app antigo).
  const contagem = contarPorOrigem(todas);
  const temas = temasDe(todas);
  const letrasPresentes = letrasComMusica(todas);
  const visiveis = filtrarMusicas(todas, filtros);
  const mostradas = visiveis.slice(0, limite);
  const semCifra = contarSemCifra(todas);

  function alternarFavorita(id: string) {
    const agora = casos.alternarFavorita(id);
    setFavoritas((atual) => {
      const nova = new Set(atual);
      if (agora) nova.add(id);
      else nova.delete(id);
      return nova;
    });
  }

  function marcar(id: string, marcada: boolean) {
    setMarcadas((atual) => {
      const nova = new Set(atual);
      if (marcada) nova.add(id);
      else nova.delete(id);
      return nova;
    });
  }

  async function excluirMarcadas() {
    const ids = [...marcadas];
    if (!ids.length || excluindo) return;
    if (!window.confirm(`Excluir ${ids.length} música(s) selecionada(s)?\n\nEsta ação não pode ser desfeita.`)) return;
    setExcluindo(true);
    try {
      const feitas = await casos.excluirVarias(ids);
      casos.avisar(`${feitas} excluída(s).`);
    } finally {
      setExcluindo(false);
      setMarcadas(new Set());
    }
  }

  return (
    <div className="page">
      <div className="page-ttl">🎵 Músicas</div>

      {podeImportar && (
        <div className="mu-adm">
          <button className="mini-btn" onClick={casos.importarMusicas}>
            📥 Importar músicas
          </button>
          <button className="mini-btn" onClick={casos.buscarCifras}>
            🎸 Buscar cifras{semCifra ? ` (${semCifra})` : ''}
          </button>
        </div>
      )}

      <div className="mt-tabs">
        {ABAS_DE_ORIGEM.map((aba) => (
          <button
            key={aba.id}
            className={filtros.origem === aba.id ? 'active' : ''}
            onClick={() => mudarFiltros({ origem: aba.id })}
          >
            {aba.nome} <b>{contagem[aba.id]}</b>
          </button>
        ))}
      </div>

      <input
        className="search-box"
        placeholder="🔍 Buscar por título, artista ou trecho da letra"
        value={filtros.busca}
        onChange={(e) => mudarFiltros({ busca: e.target.value })}
      />

      {temas.length > 0 && (
        <div className="mt-temas">
          <button className={filtros.tema ? '' : 'active'} onClick={() => mudarFiltros({ tema: '' })}>
            🏷️ Todas
          </button>
          {temas.map((tema) => (
            <button key={tema} className={filtros.tema === tema ? 'active' : ''} onClick={() => mudarFiltros({ tema })}>
              {tema}
            </button>
          ))}
        </div>
      )}

      <div className="alpha-bar">
        <button className={filtros.letra === 'TODAS' ? 'active' : ''} onClick={() => mudarFiltros({ letra: 'TODAS' })}>
          Tudo
        </button>
        {ALFABETO.map((letra) => (
          <button
            key={letra}
            className={`${filtros.letra === letra ? 'active' : ''} ${letrasPresentes.has(letra) ? 'has' : ''}`}
            onClick={() => mudarFiltros({ letra })}
          >
            {letra}
          </button>
        ))}
      </div>

      {adm && (
        <div style={{ marginBottom: 12 }}>
          <button className="mini-btn" onClick={casos.adicionarMusica}>
            ➕ Adicionar música
          </button>{' '}
          <button className="mini-btn sec" onClick={casos.verTitulosParecidos}>
            🔍 Títulos parecidos
          </button>
        </div>
      )}

      {podeExcluir && mostradas.length > 0 && (
        <label className="mu-bar">
          <input
            type="checkbox"
            checked={mostradas.every((m) => marcadas.has(m.id))}
            onChange={(e) => mostradas.forEach((m) => marcar(m.id, e.target.checked))}
          />{' '}
          TUDO
        </label>
      )}

      <div>
        {mostradas.length ? (
          mostradas.map((musica) => (
            <LinhaDaMusica
              key={musica.id}
              musica={musica}
              favorita={favoritas.has(musica.id)}
              aoAbrir={() => aoAbrir(musica.id)}
              aoFavoritar={() => alternarFavorita(musica.id)}
              selecao={
                podeExcluir ? { marcada: marcadas.has(musica.id), aoMarcar: (m) => marcar(musica.id, m) } : undefined
              }
            />
          ))
        ) : (
          <div className="empty">
            <div className="big">🎵</div>
            Nenhuma música encontrada.
          </div>
        )}
        {visiveis.length > limite ? (
          <div className="mt-more">
            <button className="mini-btn sec" onClick={() => setLimite((l) => l + TAMANHO_DA_PAGINA)}>
              ▶ Ver mais ({visiveis.length - limite} restantes)
            </button>
          </div>
        ) : (
          visiveis.length > 0 && (
            <div className="mt-more">
              <span className="mt-count">{visiveis.length} música(s)</span>
            </div>
          )
        )}
      </div>

      {marcadas.size > 0 && (
        <button className="mu-flut" disabled={excluindo} onClick={excluirMarcadas}>
          {excluindo ? 'Excluindo…' : `🗑 Excluir (${marcadas.size})`}
        </button>
      )}
    </div>
  );
}

export function TelaListaMusicas({
  casosDeUso,
  aoAbrir,
}: {
  casosDeUso: CasosDeUsoDaMusica;
  aoAbrir: (id: string) => void;
}) {
  return (
    <ProvedorDaMusica casosDeUso={casosDeUso}>
      <Conteudo aoAbrir={aoAbrir} />
    </ProvedorDaMusica>
  );
}
