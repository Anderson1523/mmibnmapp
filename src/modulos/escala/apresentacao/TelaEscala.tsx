/**
 * ESCALA DO MINISTÉRIO (React)
 * Cartões (ou tabela) por culto com os filtros Próximas / Todas / Minhas, o
 * culto desta semana em dourado e o nome do usuário destacado. Também:
 * "você está escalado", confirmar presença, confirmações (ADM), importar a
 * planilha (ADM) e a escala inteligente (ADM principal).
 * Reaproveita as classes visuais do escala.js (.esc-card, .esc-tb…).
 */
import { useEffect, useRef, useState } from 'react';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDaEscala } from '../aplicacao/casosDeUsoDaEscala';
import { MESES_CURTOS } from '../dominio/datas';
import type { AnaliseDaEscala } from '../dominio/inteligente';
import type { CultoDaEscala, FiltroDaEscala, Presenca, PreferenciasDaEscala, StatusDePresenca } from '../dominio/tipos';

const FILTROS: { id: FiltroDaEscala; nome: string }[] = [
  { id: 'proximas', nome: 'Próximas' },
  { id: 'todas', nome: 'Todas' },
  { id: 'minhas', nome: 'Minhas' },
];

const doisDigitos = (n: number) => String(n).padStart(2, '0');
const diaMes = (d: Date) => `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}`;

function BotaoImportar({ casos, texto }: { casos: CasosDeUsoDaEscala; texto: string }) {
  const campo = useRef<HTMLInputElement>(null);
  return (
    <>
      <button className="mini-btn" style={{ marginBottom: 14 }} onClick={() => campo.current?.click()}>
        📄 {texto}
      </button>
      <input
        ref={campo}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => casos.importarPlanilha(e.currentTarget)}
      />
    </>
  );
}

function CartaoDePresenca({ presenca, aoConfirmar }: { presenca: Presenca | null; aoConfirmar: (s: StatusDePresenca, obs: string) => void }) {
  const [obs, setObs] = useState(presenca?.obs || '');
  const status =
    presenca?.status === 'confirmado' ? (
      <span style={{ color: 'var(--verde-claro)', fontWeight: 700 }}>✅ Presença confirmada</span>
    ) : presenca?.status === 'ausente' ? (
      <span style={{ color: '#c0392b', fontWeight: 700 }}>❌ Você avisou que não poderá</span>
    ) : (
      <span style={{ color: '#789' }}>Ainda não confirmado</span>
    );
  return (
    <div className="card" style={{ borderLeft: '4px solid var(--verde-claro)' }}>
      <h3>✋ Confirmar presença (esta semana)</h3>
      <p style={{ fontSize: 13, color: '#556', marginBottom: 8 }}>Status atual: {status}</p>
      <div className="field">
        <label htmlFor="presObs">Observação (opcional)</label>
        {/* id "presObs": o mesmo do app antigo (o tour e confirmarPresenca leem por ele) */}
        <input id="presObs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: chego um pouco atrasado" />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-primary" onClick={() => aoConfirmar('confirmado', obs.trim())}>
          ✅ Vou participar
        </button>
        <button className="btn btn-dark" onClick={() => aoConfirmar('ausente', obs.trim())}>
          ❌ Não poderei
        </button>
      </div>
    </div>
  );
}

function CartaoDeConfirmacoes({ casos }: { casos: CasosDeUsoDaEscala }) {
  const lista = casos.confirmacoesDaSemana();
  if (!lista.length) return null;
  const confirmados = lista.filter((c) => c.presenca?.status === 'confirmado').length;
  return (
    <div className="card">
      <h3>
        ✅ Confirmações desta semana ({confirmados}/{lista.length})
      </h3>
      {lista.map(({ nome, presenca }, i) => {
        const [texto, cor] =
          presenca?.status === 'confirmado'
            ? ['CONFIRMADO', 'var(--verde-claro)']
            : presenca?.status === 'ausente'
              ? ['AUSENTE', '#c0392b']
              : ['PENDENTE', '#9aa'];
        return (
          <div className="info-row" key={`${nome}-${i}`}>
            <span className="v" style={{ fontWeight: 600, textAlign: 'left' }}>
              {nome}
              {presenca?.obs && (
                <>
                  <br />
                  <span style={{ fontWeight: 400, fontSize: 12, color: '#789' }}>{presenca.obs}</span>
                </>
              )}
            </span>
            <span className="admin-tag" style={{ background: cor }}>
              {texto}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function CaixaDeData({ culto, classe }: { culto: CultoDaEscala; classe: 'esc-dt' | 'dbox' }) {
  if (!culto.data) {
    return (
      <div className={classe}>
        <b className={classe === 'dbox' ? 'd sm' : undefined} style={classe === 'esc-dt' ? { fontSize: 13 } : undefined}>
          {culto.dataTexto || '—'}
        </b>
      </div>
    );
  }
  const mes = MESES_CURTOS[culto.data.getMonth()].toUpperCase();
  return classe === 'esc-dt' ? (
    <div className="esc-dt">
      <b>{culto.data.getDate()}</b>
      <span>{mes}</span>
    </div>
  ) : (
    <div className="dbox">
      <b className="d">{culto.data.getDate()}</b>
      <span className="m">{mes}</span>
    </div>
  );
}

function Cartoes({ cultos }: { cultos: CultoDaEscala[] }) {
  return (
    <>
      {cultos.map((culto) => (
        <div
          key={culto.indice}
          id={culto.vigente ? 'escVig' : undefined}
          className={`esc-card${culto.vigente ? ' vig' : ''}${culto.passado ? ' passado' : ''}`}
        >
          <div className="esc-head">
            <CaixaDeData culto={culto} classe="esc-dt" />
            <div className="esc-ev">
              <div className="t">{culto.evento}</div>
              <div className="s">{culto.diaDaSemana}</div>
            </div>
            {culto.vigente ? (
              <span className="esc-tag">ESTA SEMANA</span>
            ) : (
              culto.souEscalado && <span className="esc-tag eu">VOCÊ</span>
            )}
          </div>
          <div className="esc-body">
            {culto.funcoes.map((f) => (
              <div className="esc-row" key={f.funcao}>
                <div className="esc-role">{f.funcao}</div>
                <div className="esc-nomes">
                  {f.pessoas.length ? (
                    f.pessoas.map((p, i) => (
                      <span key={`${p.nome}-${i}`} className={`esc-nome${p.souEu ? ' eu' : ''}`}>
                        {p.nome}
                        {p.souEu ? ' · você' : ''}
                      </span>
                    ))
                  ) : (
                    <span className="esc-vazio">a definir</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

function Tabela({ cultos }: { cultos: CultoDaEscala[] }) {
  const funcoes = cultos[0]?.funcoes.map((f) => f.funcao) || [];
  return (
    <div className="esc-tw">
      <table className="esc-tb">
        <thead>
          <tr>
            <th className="c1">Culto</th>
            {funcoes.map((f) => (
              <th key={f}>{f}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cultos.map((culto) => (
            <tr
              key={culto.indice}
              id={culto.vigente ? 'escVig' : undefined}
              className={`${culto.vigente ? 'vig' : ''}${culto.passado ? ' pas' : ''}`}
            >
              <td className="c1">
                <div className="c1w">
                  <CaixaDeData culto={culto} classe="dbox" />
                  <div className="ev">
                    <b>{culto.evento}</b>
                    <small>
                      {culto.diaDaSemana}
                      {culto.vigente && (
                        <>
                          {' · '}
                          <i>esta semana</i>
                        </>
                      )}
                    </small>
                  </div>
                </div>
              </td>
              {culto.funcoes.map((f) => (
                <td key={f.funcao}>
                  {f.pessoas.length ? (
                    f.pessoas.map((p, i) => (
                      <span key={`${p.nome}-${i}`} className={`tn${p.souEu ? ' eu' : ''}`}>
                        {p.nome}
                      </span>
                    ))
                  ) : (
                    <span className="tv">a definir</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CartaoInteligente({ analise }: { analise: AnaliseDaEscala }) {
  return (
    <div className="card ex-card">
      <h3>🧠 Escala inteligente</h3>
      {analise.vazias.length ? (
        <>
          <p className="ex-t">⚠️ Funções sem ninguém nos próximos cultos:</p>
          <ul className="ex-l">
            {analise.vazias.slice(0, 12).map((v, i) => (
              <li key={i}>
                <b>{diaMes(v.data)}</b> {v.evento} — {v.funcao}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="ex-ok">✅ Todas as funções dos próximos cultos estão preenchidas.</p>
      )}
      {analise.semanasSeguidas.length > 0 && (
        <>
          <p className="ex-t">🔁 Escalados muitas semanas seguidas (cansaço):</p>
          <ul className="ex-l">
            {analise.semanasSeguidas.slice(0, 10).map((s) => (
              <li key={s.nome}>
                {s.nome} — <b>{s.quantidade} semanas</b>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function TelaEscala({ casosDeUso: casos }: { casosDeUso: CasosDeUsoDaEscala }) {
  const [preferencias, setPreferencias] = useState<PreferenciasDaEscala>(() => casos.lerPreferencias());
  const adm = casos.ehAdministrador();

  function mudar(p: Partial<PreferenciasDaEscala>) {
    const novas = { ...preferencias, ...p };
    setPreferencias(novas);
    casos.salvarPreferencias(novas);
  }

  // Em "Todas", leva a tela até o culto desta semana.
  useEffect(() => {
    if (preferencias.filtro !== 'todas') return;
    const t = setTimeout(() => {
      const vigente = document.getElementById('escVig');
      if (!vigente) return;
      const tabela = document.querySelector<HTMLElement>('.esc-tw');
      if (preferencias.modo === 'tabela' && tabela) tabela.scrollTop = vigente.offsetTop - 44;
      else window.scrollTo(0, vigente.getBoundingClientRect().top + window.scrollY - 140);
    }, 60);
    return () => clearTimeout(t);
  }, [preferencias]);

  if (!casos.temEscala()) {
    return (
      <div className="page">
        <div className="page-ttl">📋 Escala do Ministério</div>
        {adm && <BotaoImportar casos={casos} texto="Importar escala (Excel)" />}
        <div className="empty">
          <div className="big">📋</div>
          Nenhuma escala publicada ainda.
        </div>
      </div>
    );
  }

  const minhasFuncoes = casos.minhasFuncoesNaSemana();
  const cultos = casos.cultos(preferencias);
  const analise = casos.ehAdministradorPrincipal() ? casos.analise() : null;

  return (
    <div className="page">
      <div className="page-ttl">📋 Escala do Ministério</div>

      {minhasFuncoes && (
        <div className="card" style={{ borderLeft: '4px solid var(--dourado)' }}>
          <h3>📍 Você está escalado(a) esta semana</h3>
          <p style={{ fontSize: 14, color: '#556' }}>{minhasFuncoes}</p>
        </div>
      )}
      {adm && <BotaoImportar casos={casos} texto="Reimportar escala (Excel)" />}
      <p style={{ fontSize: 12, color: '#789', marginBottom: 10 }}>O culto desta semana aparece em dourado; seu nome também.</p>

      {minhasFuncoes && (
        <CartaoDePresenca presenca={casos.minhaPresenca()} aoConfirmar={(s, obs) => void casos.confirmarPresenca(s, obs)} />
      )}
      {adm && <CartaoDeConfirmacoes casos={casos} />}

      <div>
        <div className="esc-bar">
          <div className="esc-seg">
            {FILTROS.map((f) => (
              <button key={f.id} className={preferencias.filtro === f.id ? 'on' : ''} onClick={() => mudar({ filtro: f.id })}>
                {f.nome}
              </button>
            ))}
          </div>
          <button className="esc-modo" onClick={() => mudar({ modo: preferencias.modo === 'tabela' ? 'cartoes' : 'tabela' })}>
            {preferencias.modo === 'tabela' ? '▤ Cartões' : '▦ Tabela'}
          </button>
        </div>
        {!cultos.length ? (
          <div className="esc-vazia">
            {preferencias.filtro === 'minhas' ? 'Você não aparece na escala por enquanto.' : 'Nenhum culto para mostrar.'}
          </div>
        ) : preferencias.modo === 'tabela' ? (
          <Tabela cultos={cultos} />
        ) : (
          <Cartoes cultos={cultos} />
        )}
      </div>

      {analise && <CartaoInteligente analise={analise} />}
    </div>
  );
}
