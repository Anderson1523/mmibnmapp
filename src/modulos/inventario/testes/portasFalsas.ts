/** Portas falsas: imitam o banco e o app, para testar o inventário sem internet. */
import { vi } from 'vitest';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { PortasDoInventario } from '../aplicacao/portas';
import type { Equipamento, ListasPersonalizadas, MovimentacaoDoLog } from '../dominio/tipos';

export const USUARIO_DE_TESTE: UsuarioDoApp = { id: 'u1', nome: 'ADAIAS CEARA TAIANA' };

interface OpcoesDasPortasFalsas {
  podeCuidar?: boolean;
  usuario?: UsuarioDoApp | null;
  equipamentos?: Equipamento[];
  log?: MovimentacaoDoLog[];
  listas?: ListasPersonalizadas;
}

export function criarPortasFalsas(opcoes: OpcoesDasPortasFalsas = {}): PortasDoInventario {
  const usuario = opcoes.usuario === undefined ? USUARIO_DE_TESTE : opcoes.usuario;
  let listasGuardadas: ListasPersonalizadas = opcoes.listas ?? {};
  return {
    equipamentos: {
      buscarTodos: vi.fn(async () => opcoes.equipamentos ?? []),
      criar: vi.fn(async () => {}),
      atualizar: vi.fn(async () => {}),
      apagar: vi.fn(async () => {}),
    },
    log: {
      buscarUltimas: vi.fn(async () => opcoes.log ?? []),
    },
    fotos: {
      enviarComCopiaNoDrive: vi.fn(async (pasta: string) => ({ url: `https://falso/${pasta}/foto.jpg`, drive: 'https://drive/falso' })),
    },
    listas: {
      ler: vi.fn(() => listasGuardadas),
      salvar: vi.fn(async (listas: ListasPersonalizadas) => {
        listasGuardadas = listas;
      }),
    },
    sessao: {
      usuarioAtual: () => usuario,
      podeCuidarDoSetor: (setor: string) => !!opcoes.podeCuidar && setor === 'inventario',
      ehAdministrador: () => !!opcoes.podeCuidar,
      listarUsuarios: () => (usuario ? [usuario] : []),
    },
    vigiar: vi.fn(() => () => {}),
  };
}
