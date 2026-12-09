/**
 * Testes das telas Lista de Músicas e Favoritos com PORTAS FALSAS.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { criarCasosDeUsoDaMusica } from '../aplicacao/casosDeUsoDaMusica';
import type { PortasDaMusica } from '../aplicacao/portas';
import type { MusicaDoCadastro } from '../dominio/tipos';
import { criarPortasFalsas, MUSICA_EXEMPLO, type PortasFalsas } from '../testes/portasFalsas';
import { guardarFiltros } from './filtrosGuardados';
import { FILTROS_INICIAIS } from '../dominio/lista';
import { TelaFavoritos } from './TelaFavoritos';
import { TelaListaMusicas } from './TelaListaMusicas';

const OUTRAS: MusicaDoCadastro[] = [
  { id: 'm2', titulo: 'Agnus Dei', artista: 'Michael W. Smith', origem: 'telegram' },
  { id: 'm3', titulo: 'Bondade de Deus', tema: 'Adoração' },
];

function portas(adm = false): PortasFalsas {
  const p = criarPortasFalsas(MUSICA_EXEMPLO, OUTRAS);
  p.sessao = { ...p.sessao, ehAdministrador: () => adm, podeCuidarDoSetor: () => adm };
  return p;
}

function abrirLista(p: PortasDaMusica, aoAbrir = vi.fn()) {
  render(<TelaListaMusicas casosDeUso={criarCasosDeUsoDaMusica(p)} aoAbrir={aoAbrir} />);
  return aoAbrir;
}

describe('Tela Lista de Músicas', () => {
  afterEach(() => {
    cleanup();
    guardarFiltros(FILTROS_INICIAIS);
  });

  it('lista em ordem alfabética, com contagens e etiquetas', () => {
    abrirLista(portas());
    const titulos = [...document.querySelectorAll('.s-nm')].map((e) => e.textContent);
    expect(titulos).toEqual(['Agnus Dei', 'Bondade de Deus', 'Grande é o Senhor']);
    expect(screen.getByRole('button', { name: /Telegram 1/ })).toBeTruthy();
    expect(screen.getByText('cifra · letra · áudio')).toBeTruthy();
    expect(screen.getByText('3 música(s)')).toBeTruthy();
  });

  it('busca sem acento e filtra por origem', () => {
    abrirLista(portas());
    fireEvent.change(screen.getByPlaceholderText(/Buscar/), { target: { value: 'grande e' } });
    expect([...document.querySelectorAll('.s-nm')].map((e) => e.textContent)).toEqual(['Grande é o Senhor']);
    fireEvent.change(screen.getByPlaceholderText(/Buscar/), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Telegram/ }));
    expect([...document.querySelectorAll('.s-nm')].map((e) => e.textContent)).toEqual(['Agnus Dei']);
  });

  it('abre a música ao tocar na linha e favorita pela estrela', () => {
    const p = portas();
    const aoAbrir = abrirLista(p);
    fireEvent.click(screen.getByText('Agnus Dei'));
    expect(aoAbrir).toHaveBeenCalledWith('m2');
    fireEvent.click(screen.getAllByRole('button', { name: 'Adicionar aos favoritos' })[0]);
    expect(p.registro.favoritos.has('m2')).toBe(true);
    expect(aoAbrir).toHaveBeenCalledTimes(1);
  });

  it('membro não vê as ações de ADM', () => {
    abrirLista(portas(false));
    expect(screen.queryByText(/Adicionar música/)).toBeNull();
    expect(screen.queryByText(/Importar músicas/)).toBeNull();
    expect(document.querySelector('.mu-cb')).toBeNull();
  });

  it('ADM marca várias e exclui pelo botão flutuante', async () => {
    const p = portas(true);
    abrirLista(p);
    expect(screen.getByText(/Buscar cifras \(2\)/)).toBeTruthy();
    const caixas = document.querySelectorAll<HTMLInputElement>('.mu-cb');
    fireEvent.click(caixas[0]);
    fireEvent.click(caixas[1]);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: /Excluir \(2\)/ }));
    await vi.waitFor(() => expect(p.registro.acoes).toEqual(['excluir:m2,m3', 'aviso:2 excluída(s).']));
  });
});

describe('Tela Favoritos', () => {
  afterEach(() => cleanup());

  it('junta músicas e hinos favoritos e tira pela estrela', async () => {
    const p = portas();
    p.registro.favoritos.add('m1');
    const desmarcar = vi.fn(async () => {});
    p.hinosFavoritos = {
      listar: async () => [
        { hinario: 'Cantor Cristão', hinos: [{ numero: 12, titulo: 'Saudosa lembrança' }], desmarcar, abrir: vi.fn() },
      ],
    };
    render(<TelaFavoritos casosDeUso={criarCasosDeUsoDaMusica(p)} aoAbrir={vi.fn()} />);
    expect(screen.getByText('Grande é o Senhor')).toBeTruthy();
    expect(await screen.findByText('12 · Saudosa lembrança')).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Tirar dos favoritos' })[1]);
    await vi.waitFor(() => expect(desmarcar).toHaveBeenCalledWith(12));
    await vi.waitFor(() => expect(screen.queryByText('12 · Saudosa lembrança')).toBeNull());
  });

  it('mostra o aviso quando não há favoritos', async () => {
    render(<TelaFavoritos casosDeUso={criarCasosDeUsoDaMusica(portas())} aoAbrir={vi.fn()} />);
    expect(await screen.findByText(/ainda não tem favoritos/)).toBeTruthy();
  });
});
