/**
 * FAVORITOS (React)
 * Tudo o que o usuário marcou com ★: músicas do cadastro e hinos dos
 * hinários (Cantor, Harpa…), cada grupo na sua seção. Tocar na estrela
 * tira dos favoritos.
 */
import { useEffect, useState } from 'react';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDaMusica } from '../aplicacao/casosDeUsoDaMusica';
import type { GrupoDeHinosFavoritos } from '../aplicacao/portas';
import type { MusicaDoCadastro } from '../dominio/tipos';
import { ProvedorDaMusica, usarMusica } from './contexto';
import { LinhaDaMusica } from './TelaListaMusicas';
import './musica.css';

function Conteudo({ aoAbrir }: { aoAbrir: (id: string) => void }) {
  const casos = usarMusica();
  const [musicas, setMusicas] = useState<MusicaDoCadastro[]>(() => casos.listarFavoritas());
  const [grupos, setGrupos] = useState<GrupoDeHinosFavoritos[] | null>(null);

  useEffect(() => {
    let ativo = true;
    casos.listarHinosFavoritos().then((g) => ativo && setGrupos(g));
    return () => {
      ativo = false;
    };
  }, [casos]);

  function tirarMusica(id: string) {
    casos.alternarFavorita(id);
    setMusicas((atual) => atual.filter((m) => m.id !== id));
  }

  async function tirarHino(grupo: GrupoDeHinosFavoritos, numero: number) {
    await grupo.desmarcar(numero);
    setGrupos((atual) =>
      (atual || [])
        .map((g) => (g === grupo ? { ...g, hinos: g.hinos.filter((h) => h.numero !== numero) } : g))
        .filter((g) => g.hinos.length > 0),
    );
  }

  const carregando = grupos === null;
  const vazio = !musicas.length && !carregando && !grupos.length;

  return (
    <div className="page">
      <div className="page-ttl">⭐ Favoritos</div>
      <p style={{ fontSize: 13, color: '#789', marginBottom: 12 }}>
        Tudo o que você marcou com ★: músicas do ministério e hinos, juntos aqui.
      </p>

      {vazio && (
        <div className="empty">
          <div className="big">⭐</div>
          Você ainda não tem favoritos.
          <br />
          Toque na estrela ★ de uma música ou de um hino para salvá-los aqui.
        </div>
      )}

      {musicas.length > 0 && (
        <>
          <div className="cc-sec" style={{ marginTop: 6 }}>
            🎵 Músicas ({musicas.length})
          </div>
          {musicas.map((musica) => (
            <LinhaDaMusica
              key={musica.id}
              musica={musica}
              favorita
              aoAbrir={() => aoAbrir(musica.id)}
              aoFavoritar={() => tirarMusica(musica.id)}
            />
          ))}
        </>
      )}

      {(grupos || []).map((grupo) => (
        <div key={grupo.hinario}>
          <div className="cc-sec" style={{ marginTop: 18 }}>
            📖 {grupo.hinario} ({grupo.hinos.length})
          </div>
          {grupo.hinos.map((hino) => (
            <div
              key={hino.numero}
              className="song-row"
              role="button"
              tabIndex={0}
              onClick={() => grupo.abrir(hino.numero)}
            >
              <div className="s-ic">
                <i>📖</i>
              </div>
              <div style={{ flex: 1 }}>
                <div className="s-nm">
                  {hino.numero} · {hino.titulo}
                </div>
                <div className="s-ar">
                  {grupo.hinario}
                  {hino.detalhe ? ` · ${hino.detalhe}` : ''}
                </div>
              </div>
              <span
                className="star on"
                role="button"
                aria-label="Tirar dos favoritos"
                onClick={(e) => {
                  e.stopPropagation();
                  void tirarHino(grupo, hino.numero);
                }}
              >
                ★
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function TelaFavoritos({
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
