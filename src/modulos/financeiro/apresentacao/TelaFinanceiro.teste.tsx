/**
 * Teste da tela inteira usando PORTAS FALSAS (sem banco de verdade).
 * Só é possível porque a tela recebe os casos de uso de fora.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mesDeHoje } from '@/compartilhado/dominio/formatacao';
import { criarCasosDeUsoDoFinanceiro } from '../aplicacao/casosDeUsoDoFinanceiro';
import type { Lancamento } from '../dominio/tipos';
import { criarPortasFalsas } from '../testes/portasFalsas';
import { TelaFinanceiro } from './TelaFinanceiro';

const mesAtual = mesDeHoje();

const LANCAMENTOS: Lancamento[] = [
  { id: '1', tipo: 'entrada', descricao: 'Doação — Ana', valor: 200, data: `${mesAtual}-02` },
  { id: '2', tipo: 'saida', descricao: 'Cordas do violão', valor: 50, data: `${mesAtual}-03` },
];

function abrirTela(podeCuidar: boolean) {
  const casos = criarCasosDeUsoDoFinanceiro(criarPortasFalsas({ podeCuidar, lancamentos: LANCAMENTOS }));
  render(<TelaFinanceiro casosDeUso={casos} />);
}

describe('Tela do Financeiro', () => {
  beforeEach(() => {
    cleanup();
    (window as unknown as Record<string, unknown>).toast = () => {};
  });
  afterEach(() => cleanup());

  it('ADM de setor (sem ser ADM completo) vê entradas, saídas e a configuração da doação', async () => {
    abrirTela(true);
    expect(await screen.findByText(/Cordas do violão/)).toBeTruthy();
    expect(screen.getByText(/Doação — Ana/)).toBeTruthy();
    expect(screen.getByText('Configurar doação (PIX)')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Nova saída/ })).toBeTruthy();
  });

  it('membro comum vê só as saídas e não vê a configuração', async () => {
    abrirTela(false);
    expect(await screen.findByText(/Cordas do violão/)).toBeTruthy();
    expect(screen.queryByText(/Doação — Ana/)).toBeNull();
    expect(screen.queryByText('Configurar doação (PIX)')).toBeNull();
    expect(screen.queryByRole('button', { name: /Nova saída/ })).toBeNull();
  });
});
