/** Testes dos casos de uso dos Ensaios, com um repositório falso em memória. */
import { describe, expect, it, vi } from 'vitest';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import { criarCasosDeUsoDosEnsaios } from './casosDeUsoDosEnsaios';
import type { PortasDosEnsaios } from './portas';
import type { Ensaio } from '../dominio/tipos';

const MEMBROS: UsuarioDoApp[] = [{ id: 'u1', nome: 'Ana', email: 'ana@x.com' }];

function criarPortas(inicial: Ensaio[] = []) {
  let guardados = inicial;
  const portas: PortasDosEnsaios = {
    ensaios: {
      ler: () => guardados,
      salvar: vi.fn(async (lista: Ensaio[]) => {
        guardados = lista;
      }),
    },
    ferramentas: { abrir: vi.fn() },
    sessao: {
      usuarioAtual: () => MEMBROS[0],
      podeCuidarDoSetor: () => false,
      ehAdministrador: () => true,
      listarUsuarios: () => MEMBROS,
    },
  };
  return { portas, lidos: () => guardados };
}

describe('ensaios', () => {
  it('cria um ensaio no começo da lista e salva', async () => {
    const { portas, lidos } = criarPortas();
    const lista = await criarCasosDeUsoDosEnsaios(portas).criar([], '2026-11-20', 'Louvores');
    expect(lista).toHaveLength(1);
    expect(lista[0].nome).toBe('Louvores');
    expect(portas.ensaios.salvar).toHaveBeenCalledWith(lista);
    expect(lidos()).toEqual(lista);
  });

  it('marca presença e adiciona música sobre a lista recebida', async () => {
    const base: Ensaio[] = [{ id: 'e1', data: '2026-11-20', nome: 'X', presentes: [], musicas: [] }];
    const casos = criarCasosDeUsoDosEnsaios(criarPortas(base).portas);
    const comPresenca = await casos.alternarPresenca(base, 'e1', 'ana@x.com');
    expect(comPresenca[0].presentes).toEqual(['ana@x.com']);
    const comMusica = await casos.adicionarMusica(comPresenca, 'e1', 'Música A');
    expect(comMusica[0].musicas).toEqual([{ n: 'Música A', ms: 0 }]);
  });

  it('registra o tempo somando ao que já havia', async () => {
    const base: Ensaio[] = [{ id: 'e1', data: '2026-11-20', nome: 'X', presentes: [], musicas: [{ n: 'A', ms: 1000 }] }];
    const casos = criarCasosDeUsoDosEnsaios(criarPortas(base).portas);
    const nova = await casos.registrarTempo(base, 'e1', 0, 2500);
    expect(nova[0].musicas[0].ms).toBe(3500);
  });

  it('só ADM gerencia', () => {
    const { portas } = criarPortas();
    expect(criarCasosDeUsoDosEnsaios(portas).podeGerenciar()).toBe(true);
  });
});
