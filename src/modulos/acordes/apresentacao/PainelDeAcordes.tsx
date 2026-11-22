/**
 * PAINEL "ACORDES DESTA MÚSICA"
 * Mostra o desenho de cada acorde usado na cifra (violão ou piano, à escolha),
 * com opção de recolher. Tocar num acorde abre a janela (ouve e VARIAR).
 * Equivale ao acordesDaMusica do app antigo.
 */
import { useState } from 'react';
import { lerAcorde } from '../dominio/acorde';
import { variacoesPiano } from '../dominio/piano';
import { posicoesViolao } from '../dominio/violao';
import type { Acorde } from '../dominio/tipos';
import type { Instrumento } from '../aplicacao/portas';
import { lerInstrumento, lerRecolhido, salvarInstrumento, salvarRecolhido } from '../infraestrutura/preferenciasDeAcordes';
import { usarAcordes } from './contexto';
import { DiagramaPiano } from './DiagramaPiano';
import { DiagramaViolao } from './DiagramaViolao';

function ehValido(a: unknown): a is Acorde {
  return !!a && typeof a === 'object' && !('erro' in a) && 'pcs' in a;
}

function Celula({ nome, instrumento, aoTocar }: { nome: string; instrumento: Instrumento; aoTocar: (nome: string) => void }) {
  const acorde = lerAcorde(nome);
  if (!ehValido(acorde)) return <div className="ac-cel sem"><b>{nome}</b><small>—</small></div>;

  let desenho: React.ReactNode = <small>sem forma</small>;
  if (instrumento === 'violao') {
    const formas = posicoesViolao(acorde);
    if (formas.length) desenho = <DiagramaViolao casas={formas[0].casas} />;
  } else {
    const v = variacoesPiano(acorde)[0];
    if (v) desenho = <DiagramaPiano notas={v.notas} baixo={v.baixo} nomes={acorde.nomes} />;
  }
  return (
    <button className="ac-cel" onClick={() => aoTocar(acorde.nome)}>
      <b>{acorde.nome}</b>
      {desenho}
    </button>
  );
}

export function PainelDeAcordes({ acordes }: { acordes: string[] }) {
  const { abrirAcorde } = usarAcordes();
  const [instrumento, setInstrumento] = useState<Instrumento>(lerInstrumento);
  const [recolhido, setRecolhido] = useState<boolean>(lerRecolhido);

  if (!acordes.length) return null;

  function trocarInstrumento(novo: Instrumento) {
    setInstrumento(novo);
    salvarInstrumento(novo);
  }
  function alternarRecolhido() {
    setRecolhido((v) => {
      salvarRecolhido(!v);
      return !v;
    });
  }

  return (
    <div className="ac-box card">
      <div className="ac-h">
        <b>🎼 Acordes desta música</b>
        <div className="ac-seg">
          <button className={instrumento === 'violao' ? 'on' : ''} onClick={() => trocarInstrumento('violao')}>🎸 Violão</button>
          <button className={instrumento === 'piano' ? 'on' : ''} onClick={() => trocarInstrumento('piano')}>🎹 Piano</button>
        </div>
        <button className="ac-x" onClick={alternarRecolhido} aria-label="Mostrar ou esconder">{recolhido ? '▾' : '▴'}</button>
      </div>
      {recolhido ? (
        <div className="ac-chips">{acordes.map((c) => <span key={c}>{c}</span>)}</div>
      ) : (
        <>
          <div className={`ac-lista${instrumento === 'piano' ? ' pn' : ''}`}>
            {acordes.map((c) => <Celula key={c} nome={c} instrumento={instrumento} aoTocar={abrirAcorde} />)}
          </div>
          <p className="ac-dica">Toque num acorde (aqui ou na cifra) para ouvir e ver outras formas em 🔁 VARIAR.</p>
        </>
      )}
    </div>
  );
}
