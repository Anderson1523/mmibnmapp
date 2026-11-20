/**
 * TODOS OS CASOS DE USO DO FINANCEIRO, prontos para a tela usar.
 * Recebe as portas uma vez e devolve as ações já "ligadas" a elas.
 * A tela chama, por exemplo: casos.confirmarDoacao(doacao).
 */
import { abrirComprovante } from './casos-de-uso/abrirComprovante';
import { anexarComprovanteDaDoacao } from './casos-de-uso/anexarComprovanteDaDoacao';
import { apagarLancamento } from './casos-de-uso/apagarLancamento';
import { buscarResumoDoMes } from './casos-de-uso/buscarResumoDoMes';
import { cancelarMinhaDoacao } from './casos-de-uso/cancelarMinhaDoacao';
import { carregarDadosDoFinanceiro } from './casos-de-uso/carregarDadosDoFinanceiro';
import { lerConfiguracaoDaDoacao, salvarConfiguracaoDaDoacao, trocarFotoDoQr } from './casos-de-uso/configuracaoDaDoacao';
import { confirmarDoacao } from './casos-de-uso/confirmarDoacao';
import { nomeDoUsuarioAtual, podeCuidarDoFinanceiro } from './casos-de-uso/consultarUsuario';
import { excluirDoacaoDeVez } from './casos-de-uso/excluirDoacaoDeVez';
import { gerarPlanilhaDoMes } from './casos-de-uso/gerarPlanilhaDoMes';
import { iniciarDoacao } from './casos-de-uso/iniciarDoacao';
import { montarRecibo } from './casos-de-uso/montarRecibo';
import { recusarDoacao } from './casos-de-uso/recusarDoacao';
import { salvarLancamento, type EntradaDoLancamento } from './casos-de-uso/salvarLancamento';
import { vigiarMudancas } from './casos-de-uso/vigiarMudancas';
import type { CamposDaConfiguracao } from '../dominio/doacao';
import type { ConfiguracaoDaDoacao, Doacao } from '../dominio/tipos';
import type { PortasDoFinanceiro } from './portas';

export function criarCasosDeUsoDoFinanceiro(portas: PortasDoFinanceiro) {
  return {
    carregarDados: () => carregarDadosDoFinanceiro(portas),
    buscarResumoDoMes: (mes: string) => buscarResumoDoMes(portas, mes),
    vigiarMudancas: (aoMudar: () => void) => vigiarMudancas(portas, aoMudar),
    podeCuidarDoFinanceiro: () => podeCuidarDoFinanceiro(portas),
    nomeDoUsuarioAtual: () => nomeDoUsuarioAtual(portas),

    salvarLancamento: (entrada: EntradaDoLancamento) => salvarLancamento(portas, entrada),
    apagarLancamento: (id: string) => apagarLancamento(portas, id),
    gerarPlanilhaDoMes,

    iniciarDoacao: (entrada: { valor: number; configuracao: ConfiguracaoDaDoacao }) => iniciarDoacao(portas, entrada),
    anexarComprovanteDaDoacao: (entrada: { idDaDoacao: Promise<string>; arquivo: File | null }) => anexarComprovanteDaDoacao(portas, entrada),
    confirmarDoacao: (doacao: Doacao) => confirmarDoacao(portas, doacao),
    recusarDoacao: (doacao: Doacao) => recusarDoacao(portas, doacao),
    cancelarMinhaDoacao: (idDaDoacao: string) => cancelarMinhaDoacao(portas, idDaDoacao),
    excluirDoacaoDeVez: (doacao: Doacao) => excluirDoacaoDeVez(portas, doacao),
    montarRecibo: (doacao: Doacao) => montarRecibo(portas, doacao),
    abrirComprovante: (endereco: string) => abrirComprovante(portas, endereco),

    lerConfiguracaoDaDoacao: () => lerConfiguracaoDaDoacao(portas),
    salvarConfiguracaoDaDoacao: (entrada: { campos: CamposDaConfiguracao; atual: ConfiguracaoDaDoacao }) =>
      salvarConfiguracaoDaDoacao(portas, entrada),
    trocarFotoDoQr: (entrada: { arquivo: File | null; atual: ConfiguracaoDaDoacao }) => trocarFotoDoQr(portas, entrada),
  };
}

export type CasosDeUsoDoFinanceiro = ReturnType<typeof criarCasosDeUsoDoFinanceiro>;
