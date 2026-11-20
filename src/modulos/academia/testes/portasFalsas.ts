/** Portas falsas: imitam o banco, o Drive e o app, para testar a Academia. */
import { vi } from 'vitest';
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { PortasDaAcademia } from '../aplicacao/portas';
import type { Material } from '../dominio/tipos';

export const USUARIO_DE_TESTE: UsuarioDoApp = { id: 'u1', nome: 'ADAIAS' };

interface OpcoesDasPortasFalsas {
  ehAdmin?: boolean;
  materiais?: Material[];
  driveLigado?: boolean;
  driveConectado?: boolean;
}

export function criarPortasFalsas(opcoes: OpcoesDasPortasFalsas = {}): PortasDaAcademia {
  return {
    materiais: {
      buscarTodos: vi.fn(async () => opcoes.materiais ?? []),
      inserir: vi.fn(async () => 'material-novo'),
      atualizar: vi.fn(async () => {}),
      remover: vi.fn(async () => {}),
    },
    drive: {
      disponivel: () => opcoes.driveLigado ?? true,
      conectado: () => opcoes.driveConectado ?? true,
      conectar: vi.fn(async () => true),
      enviar: vi.fn(async (_arquivo: File, nome: string) => `https://drive.google.com/file/d/ID_${nome}/view`),
    },
    sessao: {
      usuarioAtual: () => USUARIO_DE_TESTE,
      podeCuidarDoSetor: () => !!opcoes.ehAdmin,
      ehAdministrador: () => !!opcoes.ehAdmin,
      listarUsuarios: () => [USUARIO_DE_TESTE],
    },
    vigiar: vi.fn(() => () => {}),
  };
}
