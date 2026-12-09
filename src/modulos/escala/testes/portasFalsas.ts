/** Portas de mentira para os testes da Escala. */
import type { UsuarioDoApp } from '@/compartilhado/dominio/usuario';
import type { PortasDaEscala } from '../aplicacao/portas';
import type { Escala, Presenca, PreferenciasDaEscala } from '../dominio/tipos';

export interface OpcoesFalsas {
  escala?: Escala;
  usuario?: UsuarioDoApp | null;
  usuarios?: UsuarioDoApp[];
  adm?: boolean;
  principal?: boolean;
  presencas?: Record<string, Presenca>;
}

export interface PortasFalsasDaEscala extends PortasDaEscala {
  registro: { acoes: string[]; preferencias: PreferenciasDaEscala };
}

export function criarPortasFalsas(opcoes: OpcoesFalsas = {}): PortasFalsasDaEscala {
  const registro = { acoes: [] as string[], preferencias: { filtro: 'proximas', modo: 'cartoes' } as PreferenciasDaEscala };
  return {
    escala: { ler: () => opcoes.escala ?? { colunas: [], linhas: [] } },
    preferencias: {
      ler: () => ({ ...registro.preferencias }),
      salvar: (p) => {
        registro.preferencias = { ...p };
      },
    },
    presencas: {
      de: (email) => (email && opcoes.presencas?.[email]) || null,
      confirmar: async (status, obs) => {
        registro.acoes.push(`confirmar:${status}:${obs}`);
      },
    },
    servicos: {
      importarPlanilha: () => registro.acoes.push('importar'),
      ehAdministradorPrincipal: () => !!opcoes.principal,
      formatarNome: (n) => n,
    },
    sessao: {
      usuarioAtual: () => (opcoes.usuario === undefined ? { id: 'u1', nome: 'Ana Souza', email: 'ana@x' } : opcoes.usuario),
      podeCuidarDoSetor: () => !!opcoes.adm,
      ehAdministrador: () => !!opcoes.adm,
      listarUsuarios: () => opcoes.usuarios ?? [],
    },
    registro,
  };
}
