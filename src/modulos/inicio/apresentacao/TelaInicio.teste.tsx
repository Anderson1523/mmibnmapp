/**
 * Testes do Início com PORTAS FALSAS. O relógio fica numa quarta-feira
 * (10/06/2026): esta semana = 08 a 14/06, a próxima = 15 a 21/06.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { Escala } from '@/modulos/escala/dominio/tipos';
import { criarCasosDeUsoDoSetlist } from '@/modulos/setlist/aplicacao/casosDeUsoDoSetlist';
import type { LeituraDoCulto } from '@/modulos/setlist/dominio/tipos';
import { criarCasosDeUsoDoInicio } from '../aplicacao/casosDeUsoDoInicio';
import type { PortasDoInicio } from '../aplicacao/portas';
import { TelaInicio } from './TelaInicio';

const ESCALA: Escala = {
  colunas: ['Data', 'Evento', 'Vocal'],
  linhas: [
    { celulas: { Data: '14/06', Evento: 'Culto', Vocal: 'Ana' } },
    { celulas: { Data: '21/06', Evento: 'Culto', Vocal: 'Ana / Beto' } },
  ],
};

const SETLISTS = {
  setlist: { inicio: '2026-06-08', fim: '2026-06-14', itens: ['m1', 'm2'], tema: 'Graça', youtube: 'https://yt/x' },
  setlist_prox: { inicio: '2026-06-15', fim: '2026-06-21', itens: ['m3'] },
};

function leitura(config: Record<string, unknown>): LeituraDoCulto {
  return {
    config: () => config,
    playlistLegada: () => null,
    hinoCantor: (n) => ({ n, titulo: `Hino ${n}` }),
    hinoHarpa: (n) => ({ n, titulo: `Harpa ${n}` }),
    hinoHcc: (n) => ({ n, titulo: `HCC ${n}` }),
    musica: (id) => ({ id, titulo: `Música ${id}` }),
  };
}

interface Opcoes {
  config?: Record<string, unknown>;
  carregada?: boolean;
  usuarios?: UsuarioDoApp[];
}

function abrir({ config = SETLISTS, carregada = true, usuarios = [] }: Opcoes = {}) {
  const navegacao = { irPara: vi.fn(), abrirSetlist: vi.fn() };
  const acoes = {
    ehAdmin: () => false,
    abrirItem: vi.fn(),
    projetarSetlist: vi.fn(),
    compartilhar: vi.fn(),
    montar: vi.fn(),
    criarNovo: vi.fn(),
    novoEvento: vi.fn(),
  };
  const portas: PortasDoInicio = {
    sessao: {
      usuarioAtual: () => ({ id: 'u1', nome: 'Ana Souza', email: 'ana@x' }),
      podeCuidarDoSetor: () => false,
      ehAdministrador: () => false,
      listarUsuarios: () => usuarios,
    },
    escala: { ler: () => ESCALA },
    setlist: criarCasosDeUsoDoSetlist(leitura(config), acoes),
    configuracaoCarregada: () => carregada,
    navegacao,
  };
  render(<TelaInicio casosDeUso={criarCasosDeUsoDoInicio(portas)} />);
  return navegacao;
}

describe('Tela Início', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 5, 10, 10));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('saúda e mostra o setlist desta semana com eventos e a próxima semana', () => {
    const nav = abrir();
    expect(screen.getByText(/Olá, Ana!/)).toBeTruthy();
    const badge = document.querySelector('.semana-badge')!;
    expect(badge.textContent).toMatch(/SETLIST · ESTA SEMANA/);
    expect(badge.textContent).toMatch(/08\/06 - 14\/06/);
    expect(badge.textContent).toMatch(/🔥 Graça/);
    expect(screen.getByText('Ordem dos Eventos da semana')).toBeTruthy();
    expect(screen.getByText('Música m1')).toBeTruthy();

    const proxima = screen.getByText(/SETLIST da próxima semana/).closest('.card')!;
    expect(proxima.textContent).toMatch(/15\/06 - 21\/06 · 1 música/);
    expect(proxima.textContent).toMatch(/Você está escalado\(a\) — já pode ensaiar!/);
    fireEvent.click(proxima);
    expect(nav.abrirSetlist).toHaveBeenCalledWith('prox');
  });

  it('mostra onde o usuário está na escala e os atalhos', () => {
    const nav = abrir();
    expect(screen.getByText(/Você está na escala desta semana/).parentElement!.textContent).toMatch(/função: Vocal/);
    fireEvent.click(screen.getByRole('button', { name: /Favoritos/ }));
    expect(nav.irPara).toHaveBeenCalledWith('favoritos');
  });

  it('sem setlist desta semana: "Ainda não publicado"', () => {
    abrir({ config: { setlist_prox: SETLISTS.setlist_prox } });
    expect(screen.getByText('Ainda não publicado.')).toBeTruthy();
    expect(screen.queryByText('Ordem dos Eventos da semana')).toBeNull();
  });

  it('enquanto a nuvem não responde: "Atualizando…"; sem nada: aviso', () => {
    abrir({ config: {}, carregada: false });
    expect(screen.getByText('⏳ Atualizando…')).toBeTruthy();
    cleanup();
    abrir({ config: {}, carregada: true });
    expect(screen.getByText('Nenhum SETLIST publicado ainda.')).toBeTruthy();
  });

  it('mostra o aniversariante de hoje com o link de parabéns', () => {
    abrir({ usuarios: [{ id: 'b', nome: 'Beto Lima', nasc: '1990-06-10', wpp: true, tel: '85 99999-0000' }] });
    expect(screen.getByText('🎂 Aniversariante de hoje')).toBeTruthy();
    expect(screen.getByText('Beto Lima')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Dar parabéns' }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/5585999990000/);
  });
});
