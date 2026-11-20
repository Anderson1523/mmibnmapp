/**
 * TELA DO SETOR FINANCEIRO
 * ----------------------------------------------------------------
 * Esta tela só ORGANIZA: mostra os pedaços e repassa os cliques para
 * os casos de uso. Nenhuma regra de negócio mora aqui.
 *
 *   componentes/ → pedaços visuais (resumo, listas, gráfico...)
 *   janelas/     → janelas que abrem por cima (doar, lançar...)
 *   ganchos/     → estado que se atualiza sozinho
 */
import { useCallback, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { ControleSegmentado, type OpcaoDoSegmento } from '@/compartilhado/apresentacao/componentes/ControleSegmentado';
import { baixarArquivoDeTexto, confirmar } from '@/compartilhado/apresentacao/navegador';
import '@/compartilhado/apresentacao/estilos/tema.css';
import { formatarReais, mesDeHoje } from '@/compartilhado/dominio/formatacao';
import type { CasosDeUsoDoFinanceiro } from '../aplicacao/casosDeUsoDoFinanceiro';
import { calcularSaldos, contarDoacoesPendentes, filtrarLancamentosDoMes, listarUltimosMeses, montarGraficoDeSeisMeses } from '../dominio/calculos';
import { doacaoEstaConfigurada } from '../dominio/doacao';
import type { Doacao, Lancamento } from '../dominio/tipos';
import { AcoesDoFinanceiro } from './componentes/AcoesDoFinanceiro';
import { CabecalhoDoFinanceiro } from './componentes/CabecalhoDoFinanceiro';
import { ConfiguracaoDaDoacao } from './componentes/ConfiguracaoDaDoacao';
import { GraficoDeSeisMeses } from './componentes/GraficoDeSeisMeses';
import { ListaDeDoacoesRecebidas } from './componentes/ListaDeDoacoesRecebidas';
import { ListaDeLancamentos } from './componentes/ListaDeLancamentos';
import { ListaDeMinhasDoacoes } from './componentes/ListaDeMinhasDoacoes';
import { ResumoDoSaldo } from './componentes/ResumoDoSaldo';
import { ProvedorDoFinanceiro, usarFinanceiro } from './contexto';
import { usarDadosDoFinanceiro } from './ganchos/usarDadosDoFinanceiro';
import { usarResumoDoMes } from './ganchos/usarResumoDoMes';
import { JanelaDeAnexarComprovante } from './janelas/JanelaDeAnexarComprovante';
import { JanelaDeComprovante } from './janelas/JanelaDeComprovante';
import { JanelaDeDoar } from './janelas/JanelaDeDoar';
import { JanelaDeLancamento } from './janelas/JanelaDeLancamento';
import { JanelaDeRecibo } from './janelas/JanelaDeRecibo';
import type { AbaDoFinanceiro, JanelaAberta } from './tipos';
import './financeiro.css';

const NENHUMA_JANELA: JanelaAberta = { tipo: 'nenhuma' };

/**
 * O app antigo recria a tela a cada go('financeiro').
 * Guardamos aba e mês aqui fora para não voltar ao início toda vez.
 */
const lembranca = { aba: 'lancamentos' as AbaDoFinanceiro, mes: mesDeHoje() };

function opcoesDasAbas(podeCuidar: boolean, pendentes: number): OpcaoDoSegmento<AbaDoFinanceiro>[] {
  if (podeCuidar) {
    return [
      { valor: 'lancamentos', rotulo: 'Lançamentos' },
      { valor: 'doacoesRecebidas', rotulo: 'Doações', contador: pendentes },
      { valor: 'minhasDoacoes', rotulo: 'Minhas' },
    ];
  }
  return [
    { valor: 'lancamentos', rotulo: 'Saídas' },
    { valor: 'minhasDoacoes', rotulo: 'Minhas doações' },
  ];
}

function ConteudoDaTela() {
  const casos = usarFinanceiro();
  const { lancamentos, doacoes, recarregar, tirarDoacaoDaLista } = usarDadosDoFinanceiro();
  const podeCuidar = casos.podeCuidarDoFinanceiro();

  const [aba, setAba] = useState<AbaDoFinanceiro>(lembranca.aba);
  const [mes, setMes] = useState(lembranca.mes);
  const [configuracao, setConfiguracao] = useState(casos.lerConfiguracaoDaDoacao);
  const [janela, setJanela] = useState<JanelaAberta>(NENHUMA_JANELA);
  const fecharJanela = useCallback(() => setJanela(NENHUMA_JANELA), []);

  const resumoDoBanco = usarResumoDoMes(mes, !podeCuidar, lancamentos);
  const lancamentosDoMes = filtrarLancamentosDoMes(lancamentos, mes);
  const abaVisivel: AbaDoFinanceiro = aba === 'doacoesRecebidas' && !podeCuidar ? 'lancamentos' : aba;

  function escolherAba(novaAba: AbaDoFinanceiro) {
    lembranca.aba = novaAba;
    setAba(novaAba);
  }

  function escolherMes(novoMes: string) {
    lembranca.mes = novoMes;
    setMes(novoMes);
  }

  /* ---------------------------- Ações da tela ---------------------------- */

  function abrirDoar() {
    if (!doacaoEstaConfigurada(configuracao)) return mostrarAviso('O ADM ainda não configurou a chave PIX.');
    setJanela({ tipo: 'doar' });
  }

  function baixarPlanilha() {
    const resultado = casos.gerarPlanilhaDoMes({ lancamentosDoMes, mes, podeCuidar });
    if (!resultado.ok) return mostrarAviso(resultado.mensagem);
    baixarArquivoDeTexto(resultado.valor.nomeDoArquivo, resultado.valor.conteudo, 'text/csv;charset=utf-8');
    mostrarAviso('Planilha do mês baixada ✓ (abre no Excel/Google Sheets)');
  }

  async function apagarLancamento(lancamento: Lancamento) {
    if (!confirmar(`Apagar "${lancamento.descricao}" (${formatarReais(lancamento.valor)})?`)) return;
    try {
      await casos.apagarLancamento(lancamento.id);
      mostrarAviso('Lançamento apagado ✓');
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  async function confirmarDoacao(doacao: Doacao) {
    if (!confirmar(`Confirmar o recebimento de ${formatarReais(doacao.valor)} de ${doacao.nome || 'membro'}?`)) return;
    try {
      if (!(await casos.confirmarDoacao(doacao))) return;
      mostrarAviso('Doação confirmada ✓ virou entrada no saldo.');
      recarregar();
      setJanela({ tipo: 'recibo', doacao });
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  async function recusarDoacao(doacao: Doacao) {
    if (!confirmar('Marcar como NÃO recebida? (a doação sai do seu pendente)')) return;
    try {
      await casos.recusarDoacao(doacao);
      mostrarAviso('Doação marcada como não recebida');
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  /** Some da tela na hora; o banco é atualizado em segundo plano. */
  function excluirDoacao(doacao: Doacao) {
    const pergunta = `Excluir definitivamente a doação de ${doacao.nome || 'membro'} (${formatarReais(doacao.valor)})? Isso não pode ser desfeito.`;
    if (!confirmar(pergunta)) return;
    tirarDoacaoDaLista(doacao.id);
    mostrarAviso('Doação excluída ✓');
    casos
      .excluirDoacaoDeVez(doacao)
      .then(recarregar)
      .catch((erro: Error) => mostrarAviso(`Erro ao excluir: ${erro.message}`));
  }

  function cancelarMinhaDoacao(doacao: Doacao) {
    if (!confirmar('Cancelar esta doação pendente?')) return;
    tirarDoacaoDaLista(doacao.id);
    mostrarAviso('Doação cancelada ✓');
    casos
      .cancelarMinhaDoacao(doacao.id)
      .then(recarregar)
      .catch((erro: Error) => mostrarAviso(`Erro ao apagar: ${erro.message}`));
  }

  const verComprovante = (endereco: string) => setJanela({ tipo: 'verComprovante', endereco });

  /* -------------------------------- Tela -------------------------------- */

  return (
    <div className="page fin-tela">
      <CabecalhoDoFinanceiro mesEscolhido={mes} mesesDisponiveis={listarUltimosMeses(6)} aoEscolherMes={escolherMes} />

      <ResumoDoSaldo mes={mes} saldos={calcularSaldos(lancamentos, mes)} resumoDoBanco={resumoDoBanco} mostrarEntradas={podeCuidar} />

      <AcoesDoFinanceiro
        podeCuidar={podeCuidar}
        aoClicarDoar={abrirDoar}
        aoClicarNovaSaida={() => setJanela({ tipo: 'lancamento', lancamento: null })}
        aoClicarBaixarPlanilha={baixarPlanilha}
      />

      <ControleSegmentado
        rotulo="O que mostrar"
        opcoes={opcoesDasAbas(podeCuidar, contarDoacoesPendentes(doacoes))}
        selecionado={abaVisivel}
        aoEscolher={escolherAba}
      />

      {abaVisivel === 'lancamentos' && (
        <ListaDeLancamentos
          lancamentosDoMes={lancamentosDoMes}
          podeCuidar={podeCuidar}
          aoVerComprovante={verComprovante}
          aoEditar={(lancamento) => setJanela({ tipo: 'lancamento', lancamento })}
          aoApagar={apagarLancamento}
        />
      )}
      {abaVisivel === 'doacoesRecebidas' && (
        <ListaDeDoacoesRecebidas
          doacoes={doacoes}
          aoVerComprovante={verComprovante}
          aoConfirmar={confirmarDoacao}
          aoRecusar={recusarDoacao}
          aoExcluir={excluirDoacao}
        />
      )}
      {abaVisivel === 'minhasDoacoes' && (
        <ListaDeMinhasDoacoes
          doacoes={doacoes}
          aoVerComprovante={verComprovante}
          aoAnexarComprovante={(doacao) => setJanela({ tipo: 'anexarComprovante', doacao })}
          aoCancelar={cancelarMinhaDoacao}
        />
      )}

      <GraficoDeSeisMeses meses={montarGraficoDeSeisMeses(lancamentos)} mostrarEntradas={podeCuidar} />

      {podeCuidar && <ConfiguracaoDaDoacao configuracao={configuracao} aoSalvar={setConfiguracao} />}

      {/* ------------------------- Janelas ------------------------- */}
      {janela.tipo === 'lancamento' && <JanelaDeLancamento lancamento={janela.lancamento} aoFechar={fecharJanela} aoSalvar={recarregar} />}
      {janela.tipo === 'doar' && <JanelaDeDoar configuracao={configuracao} aoFechar={fecharJanela} aoRegistrar={recarregar} />}
      {janela.tipo === 'verComprovante' && <JanelaDeComprovante endereco={janela.endereco} aoFechar={fecharJanela} />}
      {janela.tipo === 'recibo' && <JanelaDeRecibo doacao={janela.doacao} aoFechar={fecharJanela} />}
      {janela.tipo === 'anexarComprovante' && (
        <JanelaDeAnexarComprovante
          titulo="Anexar comprovante"
          explicacao={<p>Anexe a foto do comprovante desta doação pendente.</p>}
          idDaDoacao={Promise.resolve(janela.doacao.id)}
          textoDoBotao="Salvar comprovante"
          textoDoCancelar="Cancelar"
          aoFechar={fecharJanela}
          aoAnexar={() => {
            recarregar();
            fecharJanela();
          }}
        />
      )}
    </div>
  );
}

/** A tela completa. Recebe os casos de uso já montados (app real ou teste). */
export function TelaFinanceiro({ casosDeUso }: { casosDeUso: CasosDeUsoDoFinanceiro }) {
  return (
    <ProvedorDoFinanceiro casosDeUso={casosDeUso}>
      <ConteudoDaTela />
    </ProvedorDoFinanceiro>
  );
}
