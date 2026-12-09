/**
 * LEITOR DE MÚSICA DO CADASTRO (React)
 * Abas Cifra / Letra / Áudio, favoritos e zoom. A cifra (texto ou HTML) é
 * renderizada pelo domínio. As ações de ADM e integrações (editar, projetar,
 * WhatsApp, estatísticas, ao vivo) delegam ao app antigo. Reaproveita as
 * classes visuais da casca (.song-head, .tabs3, .cifra-box, .player…).
 */
import { useEffect, useState } from 'react';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDaMusica } from '../aplicacao/casosDeUsoDaMusica';
import { renderizarCifra } from '../dominio/cifra';
import type { AudioDaMusica, MusicaDoCadastro } from '../dominio/tipos';
import { proximoZoom } from '../dominio/zoom';
import { ProvedorDaMusica, usarMusica } from './contexto';
import { musicaAbertaAtual, ouvirMusicaAberta, type MusicaAberta } from './musicaAberta';
import './musica.css';

function BarraDeZoom({ zoom, aoMudar }: { zoom: number; aoMudar: (z: number) => void }) {
  return (
    <div className="zoom-bar">
      <button type="button" onClick={() => aoMudar(proximoZoom(zoom, -1))}>
        A−
      </button>
      <span className="zh">Tamanho</span>
      <button type="button" onClick={() => aoMudar(proximoZoom(zoom, 1))}>
        A+
      </button>
      <button type="button" className="rst" onClick={() => aoMudar(1)}>
        Resetar
      </button>
    </div>
  );
}

function Player({ musica }: { musica: MusicaDoCadastro }) {
  const audios: AudioDaMusica[] = musica.audios || [];
  const [atual, setAtual] = useState(0);
  if (!audios.length) {
    return (
      <div className="empty">
        <div className="big">🎧</div>
        Nenhum áudio disponível ainda.
      </div>
    );
  }
  const faixa = audios[Math.min(atual, audios.length - 1)];
  return (
    <div className="player">
      <div className="pt" id="plNome">
        {faixa.nome}
      </div>
      <div className="pa">{musica.titulo}</div>
      {/* key troca o elemento ao mudar de faixa, reiniciando o player */}
      <audio key={faixa.url} controls autoPlay src={faixa.url} />
      {audios.length > 1 && (
        <div className="player-list">
          {audios.map((a, i) => (
            <button key={`${a.url}-${i}`} className={i === atual ? 'playing' : ''} onClick={() => setAtual(i)}>
              ▶ {a.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Conteudo({ aoVoltar }: { aoVoltar: () => void }) {
  const casos = usarMusica();
  const [aberta, setAberta] = useState<MusicaAberta>(() => musicaAbertaAtual());
  const [zoom, setZoom] = useState(1);
  const [favorito, setFavorito] = useState(false);
  const [, setBump] = useState(0);

  useEffect(() => ouvirMusicaAberta(setAberta), []);

  const musica = aberta.id ? casos.obter(aberta.id) : null;

  useEffect(() => {
    setZoom(1);
    setFavorito(musica ? casos.ehFavorita(musica.id) : false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta.id]);

  if (!musica) {
    return (
      <div className="page">
        <button className="mini-btn sec" style={{ marginBottom: 12 }} onClick={aoVoltar}>
          ← Voltar
        </button>
        <div className="empty">
          <div className="big">🎵</div>
          Música não encontrada.
        </div>
      </div>
    );
  }

  const adm = casos.ehAdministrador();
  const part = casos.partituraDe(musica);
  const vivo = casos.estadoAoVivo();
  const aquiAoVivo = vivo.ativo && vivo.musica_id === musica.id;
  const recarregar = () => setBump((b) => b + 1);

  function mudarAba(aba: MusicaAberta['aba']) {
    setAberta((a) => ({ ...a, aba }));
  }
  function alternarFavorito() {
    setFavorito(casos.alternarFavorita(musica!.id));
  }

  return (
    <div className="page">
      <button className="mini-btn sec" style={{ marginBottom: 12 }} onClick={aoVoltar}>
        ← Voltar
      </button>

      <div className="song-head">
        <div className="t">{musica.titulo}</div>
        <div className="a">{musica.artista || ''}</div>
        <span className={`star ${favorito ? 'on' : ''}`} role="button" tabIndex={0} onClick={alternarFavorito}>
          ★
        </span>
      </div>

      <div className="tabs3">
        <button className={aberta.aba === 'cifra' ? 'active' : ''} onClick={() => mudarAba('cifra')}>
          <span className="ic">🎼</span>Cifra
        </button>
        {part && (
          <button onClick={() => casos.abrirPartitura(part, musica.titulo)}>
            <span className="ic">📖</span>Partitura
          </button>
        )}
        <button className={aberta.aba === 'letra' ? 'active' : ''} onClick={() => mudarAba('letra')}>
          <span className="ic">📝</span>Letra
        </button>
        <button className={aberta.aba === 'audio' ? 'active' : ''} onClick={() => mudarAba('audio')}>
          <span className="ic">🎧</span>Áudio
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0 2px' }}>
        {adm && (
          <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.enviarParaSetlist(musica.id)}>
            ➕ Enviar para o SETLIST
          </button>
        )}
        <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.projetar(musica.id)}>
          📺 Projetar
        </button>
        <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.compartilharWhatsapp(musica.id, aberta.aba)}>
          📱 WhatsApp
        </button>
        <button className="mini-btn" style={{ margin: 0 }} onClick={() => casos.abrirEstatisticas(musica.titulo)}>
          📊 Estatísticas
        </button>
      </div>

      {adm && (
        <div className="card" style={{ borderLeft: '4px solid #c0392b', marginTop: 4 }}>
          <h3>🔴 Culto ao vivo</h3>
          <p style={{ fontSize: 13, color: '#556', marginBottom: 8 }}>
            {vivo.ativo
              ? aquiAoVivo
                ? 'Transmitindo ESTA música.'
                : 'Ao vivo em outra música.'
              : 'Transmita esta música para todos acompanharem.'}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!vivo.ativo ? (
              <button
                className="mini-btn"
                onClick={() => {
                  casos.iniciarAoVivo(musica.id, aberta.aba);
                  recarregar();
                }}
              >
                ▶ Iniciar ao vivo
              </button>
            ) : aquiAoVivo ? (
              <button
                className="mini-btn sec"
                onClick={() => {
                  casos.encerrarAoVivo();
                  recarregar();
                }}
              >
                ⏹ Encerrar
              </button>
            ) : (
              <>
                <button
                  className="mini-btn"
                  onClick={() => {
                    casos.trocarAoVivo(musica.id, aberta.aba);
                    recarregar();
                  }}
                >
                  🔄 Trazer p/ esta
                </button>
                <button
                  className="mini-btn sec"
                  onClick={() => {
                    casos.encerrarAoVivo();
                    recarregar();
                  }}
                >
                  ⏹ Encerrar
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {aberta.aba === 'cifra' && (
        <>
          {musica.youtube && (
            <div className="yt-corner">
              <a className="yt-btn" href={musica.youtube} target="_blank" rel="noopener noreferrer">
                ▶ Ver no YouTube
              </a>
            </div>
          )}
          {adm && (
            <div style={{ marginBottom: 10 }}>
              <button className="mini-btn" onClick={() => casos.editarCifra(musica.id)}>
                ✏️ Editar cifra
              </button>
              {musica.cifra && (
                <button className="mini-btn sec" style={{ marginLeft: 6 }} onClick={() => casos.excluirCifra(musica.id)}>
                  🗑️ Excluir cifra
                </button>
              )}
            </div>
          )}
          <BarraDeZoom zoom={zoom} aoMudar={setZoom} />
          {part && (
            <button className="mini-btn" style={{ marginBottom: 10 }} onClick={() => casos.abrirPartitura(part, musica.titulo)}>
              📜 PARTITURA
            </button>
          )}
          {musica.cifra ? (
            <div
              className="cifra-box"
              style={{ fontSize: 14 * zoom }}
              dangerouslySetInnerHTML={{ __html: renderizarCifra(musica.cifra) }}
            />
          ) : (
            <div className="cifra-box" style={{ fontSize: 14 * zoom }}>
              <span style={{ color: '#aab' }}>Cifra ainda não cadastrada.</span>
            </div>
          )}
        </>
      )}

      {aberta.aba === 'letra' && (
        <>
          <BarraDeZoom zoom={zoom} aoMudar={setZoom} />
          <div className="letra-box" style={{ fontSize: 16 * zoom, whiteSpace: 'pre-wrap' }}>
            {musica.letra || <span style={{ color: '#aab' }}>Letra ainda não cadastrada.</span>}
          </div>
        </>
      )}

      {aberta.aba === 'audio' && <Player musica={musica} />}
    </div>
  );
}

export function TelaMusica({ casosDeUso, aoVoltar }: { casosDeUso: CasosDeUsoDaMusica; aoVoltar: () => void }) {
  return (
    <ProvedorDaMusica casosDeUso={casosDeUso}>
      <Conteudo aoVoltar={aoVoltar} />
    </ProvedorDaMusica>
  );
}
