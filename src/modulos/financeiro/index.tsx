/**
 * MÓDULO FINANCEIRO — ponto de entrada.
 * Monta os casos de uso com as implementações reais e liga a tela
 * ao menu do app: go('financeiro') passa a abrir a tela React.
 */
import { registrarTela } from '@/ponte/registrarTela';
import { TelaFinanceiro } from './apresentacao/TelaFinanceiro';
import { montarFinanceiro } from './montagem';

export function iniciarModuloFinanceiro(): void {
  const casosDeUso = montarFinanceiro();
  registrarTela('financeiro', () => <TelaFinanceiro casosDeUso={casosDeUso} />, { secao: 'financeiro' });
}
