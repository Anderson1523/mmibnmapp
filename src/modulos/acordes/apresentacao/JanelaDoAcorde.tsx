/**
 * JANELA DE UM ACORDE (VARIAR) — mostra uma forma do acorde (violão/piano),
 * toca ao abrir e permite ver as outras formas, como no Cifra Club.
 * Equivale ao abrirAcorde/montaPop do app antigo.
 */
import { useEffect, useMemo, useState } from 'react';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { lerAcorde } from '../dominio/acorde';
import { notasPiano, variacoesPiano } from '../dominio/piano';
import { notasViolao, posicoesViolao } from '../dominio/violao';
import type { Acorde } from '../dominio/tipos';
import type { Instrumento, TocadorDeAcordes } from '../aplicacao/portas';
import { lerInstrumento, salvarInstrumento } from '../infraestrutura/preferenciasDeAcordes';
import { DiagramaPiano } from './DiagramaPiano';
import { DiagramaViolao } from './DiagramaViolao';

function ehAcordeValido(a: unknown): a is Acorde {
  return !!a && typeof a === 'object' && !('erro' in a) && 'pcs' in a;
}

export function JanelaDoAcorde({ nome, tocador, aoFechar }: { nome: string; tocador: TocadorDeAcordes; aoFechar: () => void }) {
  const acorde = useMemo(() => lerAcorde(nome), [nome]);
  const [instrumento, setInstrumento] = useState<Instrumento>(lerInstrumento);
  const [i, setI] = useState(0);

  const valido = ehAcordeValido(acorde);
  const formasViolao = useMemo(() => (valido ? posicoesViolao(acorde) : []), [valido, acorde]);
  const variacoes = useMemo(() => (valido ? variacoesPiano(acorde) : []), [valido, acorde]);
  const quantidade = instrumento === 'violao' ? formasViolao.length : variacoes.length;
  const indice = quantidade ? i % quantidade : 0;

  // Toca ao abrir e sempre que mudar a forma ou o instrumento.
  useEffect(() => {
    if (!valido) return;
    if (instrumento === 'violao') {
      const f = formasViolao[indice];
      if (f) tocador.tocar('violao', notasViolao(f));
    } else {
      const v = variacoes[indice];
      if (v) tocador.tocar('piano', notasPiano(v));
    }
  }, [valido, instrumento, indice, formasViolao, variacoes, tocador]);

  function trocarInstrumento(novo: Instrumento) {
    setInstrumento(novo);
    salvarInstrumento(novo);
    setI(0);
  }

  const titulo = valido ? `🎼 ${acorde.nome}` : `🎼 ${nome}`;

  return (
    <Janela titulo={titulo} aoFechar={aoFechar} botoes={<Botao variante="secundario" onClick={aoFechar}>Fechar</Botao>}>
      {!valido ? (
        <p className="ui-vazio">Não reconheci este acorde.</p>
      ) : (
        <div className="ac-pop">
          <div className="ac-seg md">
            <button className={instrumento === 'violao' ? 'on' : ''} onClick={() => trocarInstrumento('violao')}>🎸 Violão</button>
            <button className={instrumento === 'piano' ? 'on' : ''} onClick={() => trocarInstrumento('piano')}>🎹 Piano</button>
          </div>
          <div className="ac-pop-desenho">
            {instrumento === 'violao' ? (
              formasViolao[indice] ? <DiagramaViolao casas={formasViolao[indice].casas} /> : <p className="ac-dica">Sem forma para este acorde.</p>
            ) : variacoes[indice] ? (
              <DiagramaPiano notas={variacoes[indice].notas} baixo={variacoes[indice].baixo} nomes={acorde.nomes} />
            ) : (
              <p className="ac-dica">Sem forma para este acorde.</p>
            )}
          </div>
          {quantidade > 1 && (
            <div className="ac-var">
              <button onClick={() => setI((v) => (v - 1 + quantidade) % quantidade)} aria-label="Forma anterior">‹</button>
              <span>{indice + 1} de {quantidade}</span>
              <button onClick={() => setI((v) => (v + 1) % quantidade)} aria-label="Próxima forma">›</button>
              <button className="v" onClick={() => setI((v) => (v + 1) % quantidade)}>🔁 VARIAR</button>
            </div>
          )}
          <p className="ac-dica">Toque no desenho para ouvir.</p>
          <button
            className="ac-ouvir"
            onClick={() => {
              if (instrumento === 'violao' && formasViolao[indice]) tocador.tocar('violao', notasViolao(formasViolao[indice]));
              else if (variacoes[indice]) tocador.tocar('piano', notasPiano(variacoes[indice]));
            }}
          >
            🔊 Ouvir de novo
          </button>
        </div>
      )}
    </Janela>
  );
}
