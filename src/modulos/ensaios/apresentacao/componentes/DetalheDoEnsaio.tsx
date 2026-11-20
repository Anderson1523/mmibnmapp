/**
 * DETALHE DO ENSAIO — presença dos membros e músicas com cronômetro.
 * O cronômetro é controlado aqui; ao parar, o tempo é somado e salvo.
 * Trocar de música ou sair descarta o trecho em andamento (como no app antigo).
 */
import { useEffect, useRef, useState } from 'react';
import { Botao, BotaoIcone } from '@/compartilhado/apresentacao/componentes/Botao';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { confirmar } from '@/compartilhado/apresentacao/navegador';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import { formatarCronometro, formatarDataDoEnsaio } from '../../dominio/ensaio';
import type { Ensaio } from '../../dominio/tipos';

interface PropriedadesDoDetalhe {
  ensaio: Ensaio;
  membros: UsuarioDoApp[];
  podeGerenciar: boolean;
  aoVoltar: () => void;
  aoExcluir: () => void;
  aoAlternarPresenca: (email: string) => void;
  aoAdicionarMusica: (nome: string) => void;
  aoRemoverMusica: (indice: number) => void;
  aoRegistrarTempo: (indice: number, ms: number) => void;
}

export function DetalheDoEnsaio(props: PropriedadesDoDetalhe) {
  const { ensaio, membros, podeGerenciar } = props;
  const [cronometro, setCronometro] = useState<{ indice: number; inicio: number } | null>(null);
  const [, forcarRedesenho] = useState(0);
  const novaMusica = useRef<HTMLInputElement>(null);

  // Enquanto o cronômetro roda, redesenha a cada 0,5 s para mostrar o tempo subindo.
  useEffect(() => {
    if (!cronometro) return;
    const intervalo = setInterval(() => forcarRedesenho((n) => n + 1), 500);
    return () => clearInterval(intervalo);
  }, [cronometro]);

  function tempoDaMusica(indice: number): number {
    const base = ensaio.musicas[indice]?.ms || 0;
    return cronometro?.indice === indice ? base + (Date.now() - cronometro.inicio) : base;
  }

  function alternarCronometro(indice: number) {
    if (cronometro?.indice === indice) {
      // Parar e salvar o tempo desta música.
      props.aoRegistrarTempo(indice, Date.now() - cronometro.inicio);
      setCronometro(null);
    } else {
      // Começa esta (o trecho em andamento de outra é descartado).
      setCronometro({ indice, inicio: Date.now() });
    }
  }

  function adicionar() {
    const nome = novaMusica.current?.value.trim() ?? '';
    if (!nome) return;
    props.aoAdicionarMusica(nome);
    if (novaMusica.current) novaMusica.current.value = '';
    novaMusica.current?.focus();
  }

  function excluirEnsaio() {
    if (!confirmar('Excluir este ensaio e tudo que foi anotado nele?')) return;
    props.aoExcluir();
    mostrarAviso('Ensaio excluído.');
  }

  function removerMusica(indice: number) {
    if (cronometro?.indice === indice) setCronometro(null);
    props.aoRemoverMusica(indice);
  }

  return (
    <div className="en-tela">
      <h1 className="en-titulo">🎼 {ensaio.nome || 'Ensaio'}</h1>
      <div className="en-acoes">
        <Botao variante="secundario" onClick={props.aoVoltar}>← Ensaios</Botao>
        <span className="en-data">📅 {formatarDataDoEnsaio(ensaio.data)}</span>
        {podeGerenciar && <Botao variante="perigo" icone="lixeira" onClick={excluirEnsaio}>Excluir</Botao>}
      </div>

      {/* Presença */}
      <p className="en-sub">✅ Presença {podeGerenciar ? '(toque para marcar)' : ''} · {ensaio.presentes.length}/{membros.length}</p>
      {podeGerenciar ? (
        membros.length ? (
          <ul className="en-caixa">
            {membros.map((membro) => {
              const marcado = ensaio.presentes.includes(membro.email ?? '');
              return (
                <li key={membro.email || membro.id}>
                  <button type="button" className={`en-presenca${marcado ? ' marcado' : ''}`} onClick={() => props.aoAlternarPresenca(membro.email ?? '')}>
                    <span className="en-presenca__nome">{membro.nome || membro.email}</span>
                    <b>{marcado ? '✔' : ''}</b>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="ui-vazio">Sem membros carregados.</p>
        )
      ) : null}

      {/* Músicas + cronômetro */}
      <p className="en-sub">🎵 Músicas do ensaio {cronometro ? '· ⏱ cronômetro ativo' : ''}</p>
      {ensaio.musicas.length ? (
        <ul className="en-caixa">
          {ensaio.musicas.map((musica, indice) => {
            const rodando = cronometro?.indice === indice;
            return (
              <li className="en-musica" key={indice}>
                <span className="en-musica__nome">{indice + 1}. {musica.n}</span>
                <b className="en-musica__tempo">{formatarCronometro(tempoDaMusica(indice))}</b>
                <button type="button" className={`en-cron${rodando ? ' rodando' : ''}`} onClick={() => alternarCronometro(indice)}>
                  {rodando ? '■ Parar' : '▶ Tempo'}
                </button>
                {podeGerenciar && <BotaoIcone icone="lixeira" rotulo="Remover música" tom="negativo" onClick={() => removerMusica(indice)} />}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="ui-vazio">Nenhuma música na lista ainda.</p>
      )}

      {podeGerenciar && (
        <>
          <div className="en-add">
            <input ref={novaMusica} className="ui-entrada" placeholder="Nome da próxima música…" onKeyDown={(e) => e.key === 'Enter' && adicionar()} />
            <Botao variante="marca" icone="mais" onClick={adicionar}>Add</Botao>
          </div>
          <p className="en-dica">▶ Tempo mede cada música; a soma fica salva no ensaio. O metrônomo está no botão lá em cima.</p>
        </>
      )}
    </div>
  );
}
