/**
 * TELA DO HINÁRIO PARA O CULTO CRISTÃO (HCC) — leitor.
 * Lista com busca ↔ visão do hino (cifra em texto, transpor, rolagem, acordes).
 * A edição de cifra e o cadastro pelo ADM virão numa etapa seguinte.
 */
import { useEffect, useMemo, useState } from 'react';
import { registrarJanelaAberta } from '@/compartilhado/apresentacao/botaoVoltar';
import { ProvedorDeAcordes } from '@/modulos/acordes/apresentacao/contexto';
import { criarTocador } from '@/modulos/acordes/montagem';
import '@/modulos/acordes/apresentacao/acordes.css';
import type { CasosDeUsoDoHcc } from '../aplicacao/casosDeUsoDoHcc';
import { buscar } from '../dominio/busca';
import { lerFavoritos, lerTamanhoDaLetra, salvarFavoritos, salvarTamanhoDaLetra } from '../infraestrutura/preferenciasLocais';
import { ListaHcc } from './componentes/ListaHcc';
import { HinoHccView } from './componentes/HinoHccView';
import { usarDadosDoHcc } from './ganchos/usarDadosDoHcc';
import './hcc.css';

/** Guarda a busca e o hino aberto fora do componente (o menu não zera). */
const lembranca: { busca: string; hinoAberto: number | null } = { busca: '', hinoAberto: null };

function limitarTamanho(tamanho: number): number {
  return Math.min(34, Math.max(14, tamanho));
}

function ConteudoDaTela({ casos }: { casos: CasosDeUsoDoHcc }) {
  const { hinos, carregando } = usarDadosDoHcc(casos);
  const [busca, setBusca] = useState(lembranca.busca);
  const [hinoAberto, setHinoAberto] = useState<number | null>(lembranca.hinoAberto);
  const [favoritos, setFavoritos] = useState<Set<number>>(lerFavoritos);
  const [tamanhoDaLetra, setTamanhoDaLetra] = useState<number>(lerTamanhoDaLetra);

  useEffect(() => {
    if (hinoAberto == null) return;
    return registrarJanelaAberta(() => voltar());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hinoAberto]);

  function abrir(numero: number) {
    lembranca.hinoAberto = numero;
    setHinoAberto(numero);
    window.scrollTo(0, 0);
  }
  function voltar() {
    lembranca.hinoAberto = null;
    setHinoAberto(null);
  }
  function mudarBusca(valor: string) {
    lembranca.busca = valor;
    setBusca(valor);
  }
  function alternarFavorito(n: number) {
    setFavoritos((atuais) => {
      const novos = new Set(atuais);
      if (novos.has(n)) novos.delete(n); else novos.add(n);
      salvarFavoritos(novos);
      return novos;
    });
  }
  function ajustarFonte(delta: number) {
    setTamanhoDaLetra((t) => {
      const novo = limitarTamanho(t + delta);
      salvarTamanhoDaLetra(novo);
      return novo;
    });
  }

  const hino = hinoAberto != null ? hinos.find((h) => h.n === hinoAberto) : undefined;

  if (hino) {
    const i = hinos.indexOf(hino);
    return (
      <HinoHccView
        hino={hino}
        anterior={hinos[i - 1]}
        proximo={hinos[i + 1]}
        casos={casos}
        favoritado={favoritos.has(hino.n)}
        tamanhoDaLetra={tamanhoDaLetra}
        aoVoltar={voltar}
        aoAbrir={abrir}
        aoFavoritar={() => alternarFavorito(hino.n)}
        aoAjustarFonte={ajustarFonte}
      />
    );
  }

  const resultado = buscar(hinos, busca);

  return (
    <div className="page cc-page hcc-lista">
      <div className="page-ttl">📕 Hinário para o Culto Cristão</div>
      <p style={{ fontSize: 13, color: '#789', marginBottom: 12 }}>
        {carregando ? 'carregando…' : `${hinos.length} hinos`} · use a busca por número, título ou letra
      </p>
      <input
        className="search-box"
        placeholder="🔎 Número ou título do hino"
        value={busca}
        onChange={(e) => mudarBusca(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const primeiro = resultado.titulo[0] || resultado.letra[0];
            if (primeiro) abrir(primeiro.n);
          }
        }}
      />
      <ListaHcc resultado={resultado} favoritos={favoritos} aoAbrir={abrir} aoFavoritar={alternarFavorito} />
      <p className="cc-foot">HCC · cifragens em PDF da Coletânea HCC (André Luís Souza) · cifras no app escritas pelos ADMs</p>
    </div>
  );
}

export function TelaHcc({ casosDeUso }: { casosDeUso: CasosDeUsoDoHcc }) {
  const tocador = useMemo(() => criarTocador(), []);
  return (
    <ProvedorDeAcordes tocador={tocador}>
      <ConteudoDaTela casos={casosDeUso} />
    </ProvedorDeAcordes>
  );
}
