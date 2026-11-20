/**
 * PORTAS FALSAS — imitam o banco e o app, para testar sem internet.
 * Cada teste pode trocar só a parte que interessa:
 *   criarPortasFalsas({ podeCuidar: true, lancamentos: [...] })
 */
import { vi } from 'vitest';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { PortasDoFinanceiro } from '../aplicacao/portas';
import type { ConfiguracaoDaDoacao, Doacao, Lancamento } from '../dominio/tipos';

export const USUARIO_DE_TESTE: UsuarioDoApp = { id: 'u1', nome: 'WENDELL PEREIRA CARNEIRO' };

interface OpcoesDasPortasFalsas {
  podeCuidar?: boolean;
  usuario?: UsuarioDoApp | null;
  lancamentos?: Lancamento[];
  doacoes?: Doacao[];
  configuracao?: Partial<ConfiguracaoDaDoacao>;
}

export function criarPortasFalsas(opcoes: OpcoesDasPortasFalsas = {}): PortasDoFinanceiro {
  const usuario = opcoes.usuario === undefined ? USUARIO_DE_TESTE : opcoes.usuario;
  return {
    lancamentos: {
      buscarTodos: vi.fn(async () => opcoes.lancamentos ?? []),
      buscarResumoDoMes: vi.fn(async () => null),
      criar: vi.fn(async () => {}),
      atualizar: vi.fn(async () => {}),
      apagar: vi.fn(async () => {}),
    },
    doacoes: {
      buscarTodas: vi.fn(async () => opcoes.doacoes ?? []),
      registrar: vi.fn(async () => 'doacao-nova'),
      anexarComprovante: vi.fn(async () => {}),
      confirmar: vi.fn(async () => {}),
      recusar: vi.fn(async () => {}),
      apagar: vi.fn(async () => {}),
      excluirDeVez: vi.fn(async () => {}),
    },
    arquivos: {
      enviar: vi.fn(async (pasta: string) => `https://falso/${pasta}/arquivo.jpg`),
      enviarComCopiaNoDrive: vi.fn(async (pasta: string) => ({ url: `https://falso/${pasta}/arquivo.jpg`, drive: 'https://drive/falso' })),
      enderecoParaAbrir: vi.fn(async (endereco: string) => endereco),
    },
    configuracao: {
      ler: vi.fn(() => opcoes.configuracao),
      salvar: vi.fn(async () => {}),
    },
    sessao: {
      usuarioAtual: () => usuario,
      podeCuidarDoSetor: (setor: string) => !!opcoes.podeCuidar && setor === 'financeiro',
      ehAdministrador: () => !!opcoes.podeCuidar,
      listarUsuarios: () => (usuario ? [usuario] : []),
    },
    vigiar: vi.fn(() => () => {}),
  };
}
