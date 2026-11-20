/**
 * TELA "MÚSICAS QUE JÁ CANTAMOS"
 * Histórico com busca, filtros e ordenação; painel de estatísticas;
 * e, para o ADM, editar registros e exportar CSV.
 */
import { useMemo, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { baixarArquivoDeTexto } from '@/compartilhado/apresentacao/navegador';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDasCantadas } from '../aplicacao/casosDeUsoDasCantadas';
import { estatisticasGerais } from '../dominio/estatisticas';
import { filtrar, FILTROS_VAZIOS } from '../dominio/registro';
import type { FiltrosDasCantadas, RegistroDerivado } from '../dominio/tipos';
import { BarraDeFiltros } from './componentes/BarraDeFiltros';
import { ListaDasCantadas } from './componentes/ListaDasCantadas';
import { PainelEstatisticas } from './componentes/PainelEstatisticas';
import { ProvedorDasCantadas, usarCantadas } from './contexto';
import { JanelaEditarRegistros } from './janelas/JanelaEditarRegistros';
import { JanelaEstatisticasMusica } from './janelas/JanelaEstatisticasMusica';
import './cantadas.css';

/** Guarda os filtros fora do componente, para o menu não zerar a navegação. */
const lembranca: { filtros: FiltrosDasCantadas } = { filtros: { ...FILTROS_VAZIOS } };

type Modal = { tipo: 'nenhuma' } | { tipo: 'musica'; nome: string } | { tipo: 'editar' };

function ConteudoDaTela() {
  const casos = usarCantadas();
  const ehAdmin = casos.ehAdmin();

  const [versao, setVersao] = useState(0); // sobe após edições, para recarregar
  const [filtros, setFiltros] = useState<FiltrosDasCantadas>(lembranca.filtros);
  const [estatisticasAbertas, setEstatisticasAbertas] = useState(false);
  const [modal, setModal] = useState<Modal>({ tipo: 'nenhuma' });

  const derivados = useMemo(() => casos.carregarHistorico(), [casos, versao]);
  const visiveis = filtrar(derivados, filtros);

  function mudarFiltro(campo: keyof FiltrosDasCantadas, valor: string) {
    const novos = { ...filtros, [campo]: valor };
    if (campo === 'mes' || campo === 'ano') novos.data = '';
    lembranca.filtros = novos;
    setFiltros(novos);
  }

  function limpar() {
    lembranca.filtros = { ...FILTROS_VAZIOS, ordem: filtros.ordem };
    setFiltros(lembranca.filtros);
  }

  function exportar() {
    const resultado = casos.exportarCsv(filtros);
    if (!resultado.ok) return mostrarAviso(resultado.mensagem);
    baixarArquivoDeTexto('historico_musicas.csv', resultado.valor, 'text/csv;charset=utf-8');
    mostrarAviso(`CSV exportado ✓ (${visiveis.length} registros)`);
  }

  function abrir(derivado: RegistroDerivado) {
    casos.abrirMusica(derivado.registro.m, derivado.registro.a ?? '');
  }

  return (
    <div className="ct-tela">
      <h1 className="ct-titulo">🎶 Histórico de músicas</h1>

      <Botao variante="secundario" onClick={() => setEstatisticasAbertas((v) => !v)}>📊 {estatisticasAbertas ? 'Ocultar' : 'Ver'} estatísticas</Botao>
      {estatisticasAbertas && <PainelEstatisticas estatisticas={estatisticasGerais(derivados)} />}

      {ehAdmin && <Botao variante="secundario" icone="lapis" onClick={() => setModal({ tipo: 'editar' })}>Editar registros</Botao>}

      <BarraDeFiltros filtros={filtros} derivados={derivados} ehAdmin={ehAdmin} aoMudar={mudarFiltro} aoLimpar={limpar} aoExportar={exportar} />

      <div className="ct-contagem">{visiveis.length} de {derivados.length} registros</div>

      <ListaDasCantadas
        registros={visiveis}
        ordem={filtros.ordem}
        aoAbrir={abrir}
        aoVerEstatisticas={(derivado) => setModal({ tipo: 'musica', nome: derivado.registro.m })}
      />

      {modal.tipo === 'musica' && <JanelaEstatisticasMusica casos={casos} nome={modal.nome} aoFechar={() => setModal({ tipo: 'nenhuma' })} />}
      {modal.tipo === 'editar' && (
        <JanelaEditarRegistros aoFechar={() => setModal({ tipo: 'nenhuma' })} aoMudou={() => setVersao((n) => n + 1)} />
      )}
    </div>
  );
}

export function TelaCantadas({ casosDeUso }: { casosDeUso: CasosDeUsoDasCantadas }) {
  return (
    <div className="page">
      <ProvedorDasCantadas casosDeUso={casosDeUso}>
        <ConteudoDaTela />
      </ProvedorDasCantadas>
    </div>
  );
}
