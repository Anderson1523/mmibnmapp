/**
 * TELA DO CANTOR CRISTÃO (leitor)
 * Lista de hinos com busca ↔ visão do hino (cifra, transpor, rolagem, letra).
 * A edição de cifra pelo ADM virá numa etapa seguinte.
 */
import { useEffect, useMemo, useState } from 'react';
import { registrarJanelaAberta } from '@/compartilhado/apresentacao/botaoVoltar';
import { ProvedorDeAcordes } from '@/modulos/acordes/apresentacao/contexto';
import { criarTocador } from '@/modulos/acordes/montagem';
import '@/modulos/acordes/apresentacao/acordes.css';
import type { CasosDeUsoDoCantor } from '../aplicacao/casosDeUsoDoCantor';
import type { ConfiguracaoDoHinario } from '../aplicacao/configuracaoDoHinario';
import { infoDoTom, passoCurto } from '../dominio/acordes';
import { buscar } from '../dominio/busca';
import { limitarTamanho, type PreferenciasDoCantor } from '../dominio/preferencias';
import { acharHino, vizinhos } from '../dominio/ordenacao';
import { ListaDeHinos } from './componentes/ListaDeHinos';
import { HinoView } from './componentes/HinoView';
import { ProvedorDoCantor, usarCantor } from './contexto';
import { usarDadosDoCantor } from './ganchos/usarDadosDoCantor';

/**
 * Guarda a busca e o hino aberto fora do componente (o menu não zera).
 * É POR HINÁRIO (uma lembrança para o Cantor, outra para a Harpa…), senão
 * abrir um hino num hinário vazaria para o outro.
 */
interface Lembranca {
  busca: string;
  hinoAberto: number | null;
}
const lembrancasPorHinario: Record<string, Lembranca> = {};
function lembrancaDoHinario(rota: string): Lembranca {
  return (lembrancasPorHinario[rota] ??= { busca: '', hinoAberto: null });
}

function ConteudoDaTela({ configuracao }: { configuracao: ConfiguracaoDoHinario }) {
  const lembranca = lembrancaDoHinario(configuracao.rota);
  const casos = usarCantor();
  const dados = usarDadosDoCantor();
  const ehAdmin = casos.ehAdmin();

  const [busca, setBusca] = useState(lembranca.busca);
  const [hinoAberto, setHinoAberto] = useState<number | null>(lembranca.hinoAberto);

  // O "voltar" do celular, com um hino aberto, retorna à lista.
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

  function mudarPreferencias(muda: (p: PreferenciasDoCantor) => PreferenciasDoCantor) {
    dados.salvarPreferencias(muda(dados.preferencias));
  }

  const hino = hinoAberto != null ? acharHino(dados.hinos, hinoAberto) : undefined;

  if (hino) {
    const tc = casos.tomDoCulto(hino.n);
    const pessoal = Object.prototype.hasOwnProperty.call(dados.preferencias.tr, hino.n);
    const passos = pessoal ? dados.preferencias.tr[hino.n] || 0 : tc;
    const { tom, bemois } = infoDoTom(hino, passos);
    const { anterior, proximo } = vizinhos(dados.hinos, hino.n);

    const transpor = (delta: number) => {
      const atual = pessoal ? dados.preferencias.tr[hino.n] || 0 : tc;
      const novo = passoCurto(atual + delta);
      mudarPreferencias((p) => {
        const tr = { ...p.tr };
        if (novo === tc) delete tr[hino.n];
        else tr[hino.n] = novo;
        return { ...p, tr };
      });
    };
    const tomOriginal = () =>
      mudarPreferencias((p) => {
        const tr = { ...p.tr };
        if (tc) tr[hino.n] = 0;
        else delete tr[hino.n];
        return { ...p, tr };
      });

    return (
      <HinoView
        hino={hino}
        anterior={anterior}
        proximo={proximo}
        passos={passos}
        bemois={bemois}
        tomMostrado={tom}
        tomDoCultoAtivo={!pessoal && !!tc}
        tamanhoDaLetra={dados.preferencias.fs}
        mostrarCifras={dados.preferencias.cifras}
        favoritado={dados.favoritos.has(hino.n)}
        linkYoutube={dados.links[hino.n]}
        edicoes={dados.edicoes}
        ehAdmin={ehAdmin}
        velocidade={dados.preferencias.scrollSpeed}
        mudarVelocidade={(v) => mudarPreferencias((p) => ({ ...p, scrollSpeed: v }))}
        aoVoltar={voltar}
        aoAbrir={abrir}
        aoFavoritar={() => dados.alternarFavorito(hino.n)}
        aoAlternarCifras={() => mudarPreferencias((p) => ({ ...p, cifras: !p.cifras }))}
        aoTranspor={transpor}
        aoTomOriginal={tomOriginal}
        aoAjustarFonte={(delta) => mudarPreferencias((p) => ({ ...p, fs: limitarTamanho(p.fs + delta) }))}
        aoPartitura={() => casos.abrirPartitura(hino)}
        aoEstatisticas={() => casos.abrirEstatisticas(hino.titulo)}
      />
    );
  }

  const resultado = buscar(dados.indice, dados.hinos, busca);

  return (
    <div className="page cc-page">
      <div className="page-ttl">{configuracao.tituloDaLista}</div>
      <p style={{ fontSize: 13, color: '#789', marginBottom: 12 }}>
        {dados.hinos.length} hinos cifrados · use a busca por número, título ou letra
        {ehAdmin ? ' · ' : ' · somente o ADM edita as cifras'}
        {ehAdmin && <b style={{ color: 'var(--verde-med)' }}>você é ADM e pode editar as cifras</b>}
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
      <ListaDeHinos
        resultado={resultado}
        favoritos={dados.favoritos}
        edicoes={dados.edicoes}
        ehAdmin={ehAdmin}
        aoAbrir={abrir}
        aoFavoritar={dados.alternarFavorito}
      />
      <p className="cc-foot">{configuracao.rodapeDaLista}</p>
    </div>
  );
}

export function TelaCantor({ casosDeUso, configuracao }: { casosDeUso: CasosDeUsoDoCantor; configuracao: ConfiguracaoDoHinario }) {
  const tocador = useMemo(() => criarTocador(), []);
  return (
    <ProvedorDoCantor casosDeUso={casosDeUso}>
      <ProvedorDeAcordes tocador={tocador}>
        <ConteudoDaTela configuracao={configuracao} />
      </ProvedorDeAcordes>
    </ProvedorDoCantor>
  );
}
