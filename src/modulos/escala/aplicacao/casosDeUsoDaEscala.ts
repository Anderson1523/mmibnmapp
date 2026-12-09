/**
 * CASOS DE USO DA ESCALA
 * Junta a planilha, o usuário e as presenças e entrega à tela tudo pronto.
 * Importar a planilha e confirmar presença seguem pelo app antigo (portas).
 */
import { indiceDaSemana } from '../dominio/datas';
import { apararColunas, colunasDoUsuarioNaLinha, filtrarCultos, funcoesDoUsuarioNaSemana, montarCultos } from '../dominio/escala';
import { analisarEscala, type AnaliseDaEscala } from '../dominio/inteligente';
import type { CultoDaEscala, Presenca, PreferenciasDaEscala, StatusDePresenca } from '../dominio/tipos';
import type { PortasDaEscala } from './portas';

/** Um escalado da semana e se já respondeu (para o ADM). */
export interface ConfirmacaoDoEscalado {
  nome: string;
  presenca: Presenca | null;
}

export function criarCasosDeUsoDaEscala(portas: PortasDaEscala) {
  const escala = () => apararColunas(portas.escala.ler());
  const nomeDoUsuario = () => portas.sessao.usuarioAtual()?.nome;

  return {
    ehAdministrador: (): boolean => portas.sessao.ehAdministrador(),
    ehAdministradorPrincipal: (): boolean => portas.servicos.ehAdministradorPrincipal(),

    temEscala: (): boolean => escala().colunas.length > 0,

    /** Os cultos já filtrados (Próximas / Todas / Minhas). */
    cultos(preferencias: PreferenciasDaEscala, agora = new Date()): CultoDaEscala[] {
      const todos = montarCultos(escala(), nomeDoUsuario(), agora, portas.servicos.formatarNome);
      return filtrarCultos(todos, preferencias.filtro, agora);
    },

    /** Colunas da escala desta semana em que o usuário aparece ('' = nenhuma). */
    minhasFuncoesNaSemana: (agora = new Date()): string => funcoesDoUsuarioNaSemana(escala(), nomeDoUsuario(), agora),

    minhaPresenca: (): Presenca | null => portas.presencas.de(portas.sessao.usuarioAtual()?.email),
    confirmarPresenca: (status: StatusDePresenca, obs: string): Promise<void> => portas.presencas.confirmar(status, obs),

    /** Para o ADM: quem está escalado nesta semana e se confirmou. */
    confirmacoesDaSemana(agora = new Date()): ConfirmacaoDoEscalado[] {
      const E = escala();
      const i = indiceDaSemana(E, agora);
      if (i < 0) return [];
      return portas.sessao
        .listarUsuarios()
        .filter((u) => colunasDoUsuarioNaLinha(E, E.linhas[i], u.nome).length > 0)
        .map((u) => ({ nome: u.nome, presenca: portas.presencas.de(u.email) }));
    },

    /** Análise para o ADM principal (vazias, cansaço, quem mais serviu). */
    analise: (agora = new Date()): AnaliseDaEscala | null => analisarEscala(portas.escala.ler(), agora),

    lerPreferencias: (): PreferenciasDaEscala => portas.preferencias.ler(),
    salvarPreferencias: (p: PreferenciasDaEscala): void => portas.preferencias.salvar(p),

    importarPlanilha: (campo: HTMLInputElement): void => portas.servicos.importarPlanilha(campo),
  };
}

export type CasosDeUsoDaEscala = ReturnType<typeof criarCasosDeUsoDaEscala>;
