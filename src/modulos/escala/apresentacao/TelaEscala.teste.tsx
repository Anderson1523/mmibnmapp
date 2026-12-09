/**
 * Testes da tela da Escala com PORTAS FALSAS e o relógio fixo numa
 * quarta-feira (10/06/2026), para o "culto desta semana" ser o de 14/06.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { criarCasosDeUsoDaEscala } from '../aplicacao/casosDeUsoDaEscala';
import type { Escala } from '../dominio/tipos';
import { criarPortasFalsas, type OpcoesFalsas } from '../testes/portasFalsas';
import { TelaEscala } from './TelaEscala';

const ESCALA: Escala = {
  colunas: ['Data', 'Evento', 'Vocal', 'Piano'],
  linhas: [
    { celulas: { Data: '07/06', Evento: 'CULTO DA NOITE', Vocal: 'Beto', Piano: '' } },
    { celulas: { Data: '14/06', Evento: 'CULTO DA NOITE', Vocal: 'Caio', Piano: 'Ana' } },
    { celulas: { Data: '21/06', Evento: 'SANTA CEIA', Vocal: 'Ana / Beto', Piano: 'x' } },
  ],
};

function abrir(opcoes: OpcoesFalsas = {}) {
  const portas = criarPortasFalsas({ escala: ESCALA, ...opcoes });
  render(<TelaEscala casosDeUso={criarCasosDeUsoDaEscala(portas)} />);
  return portas;
}

const eventos = () => [...document.querySelectorAll('.esc-ev .t')].map((e) => e.textContent);

describe('Tela da Escala', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 5, 10, 10));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('mostra os próximos cultos, a semana em dourado e o seu nome', () => {
    abrir();
    expect(eventos()).toEqual(['Culto da Noite', 'Santa Ceia']);
    expect(document.querySelector('.esc-card.vig')?.textContent).toMatch(/ESTA SEMANA/);
    expect(screen.getAllByText('Ana · você')).toHaveLength(2);
    const cartao = screen.getByText(/Você está escalado\(a\) esta semana/).closest('.card');
    expect(cartao?.textContent).toMatch(/Piano$/);
    // célula "x" = ninguém
    expect(screen.getAllByText('a definir').length).toBeGreaterThan(0);
  });

  it('troca filtros e modo tabela, guardando a escolha', () => {
    const portas = abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(eventos()).toEqual(['Culto da Noite', 'Culto da Noite', 'Santa Ceia']);
    fireEvent.click(screen.getByRole('button', { name: 'Minhas' }));
    expect(eventos()).toEqual(['Culto da Noite', 'Santa Ceia']);
    fireEvent.click(screen.getByRole('button', { name: /Tabela/ }));
    expect(document.querySelector('table.esc-tb')).toBeTruthy();
    expect(portas.registro.preferencias).toEqual({ filtro: 'minhas', modo: 'tabela' });
  });

  it('confirma presença com a observação', () => {
    const portas = abrir();
    fireEvent.change(screen.getByLabelText(/Observação/), { target: { value: ' chego 19h ' } });
    fireEvent.click(screen.getByRole('button', { name: /Vou participar/ }));
    expect(portas.registro.acoes).toEqual(['confirmar:confirmado:chego 19h']);
  });

  it('quem não está na semana não vê o cartão de presença', () => {
    abrir({ usuario: { id: 'u2', nome: 'Zeca' } });
    expect(screen.queryByText(/Confirmar presença/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Minhas' }));
    expect(screen.getByText('Você não aparece na escala por enquanto.')).toBeTruthy();
  });

  it('ADM vê confirmações da semana e o botão de importar', () => {
    abrir({
      adm: true,
      usuarios: [
        { id: 'a', nome: 'Ana Souza', email: 'ana@x' },
        { id: 'c', nome: 'Caio Lima', email: 'caio@x' },
        { id: 'z', nome: 'Zeca', email: 'zeca@x' },
      ],
      presencas: { 'ana@x': { status: 'confirmado', obs: 'ok' } },
    });
    expect(screen.getByText(/Confirmações desta semana \(1\/2\)/)).toBeTruthy();
    expect(screen.getByText('CONFIRMADO')).toBeTruthy();
    expect(screen.getByText('PENDENTE')).toBeTruthy();
    expect(screen.getByText(/Reimportar escala/)).toBeTruthy();
    expect(screen.queryByText(/Escala inteligente/)).toBeNull();
  });

  it('ADM principal vê a escala inteligente', () => {
    abrir({ adm: true, principal: true });
    expect(screen.getByText(/Escala inteligente/)).toBeTruthy();
  });

  it('sem escala: aviso e, para o ADM, importar', () => {
    abrir({ escala: { colunas: [], linhas: [] }, adm: true });
    expect(screen.getByText('Nenhuma escala publicada ainda.')).toBeTruthy();
    expect(screen.getByText(/Importar escala/)).toBeTruthy();
  });
});
