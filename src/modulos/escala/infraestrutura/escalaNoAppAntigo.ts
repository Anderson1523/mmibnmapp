/** IMPLEMENTAÇÕES DAS PORTAS DA ESCALA — via app antigo e aparelho. */
import {
  confirmarPresencaNaEscala,
  ehAdministradorPrincipal,
  formatarNomeProprio,
  importarPlanilhaDaEscala,
  obterEscalaDoApp,
  presencaNaSemana,
} from '@/ponte/appAntigo';
import type { PreferenciasGuardadas, Presencas, RepositorioDaEscala, ServicosDaEscala } from '../aplicacao/portas';
import type { PreferenciasDaEscala, StatusDePresenca } from '../dominio/tipos';

export const escalaNoAppAntigo: RepositorioDaEscala = {
  ler: obterEscalaDoApp,
};

/** Mesma chave do escala.js antigo, para manter a escolha de cada um. */
const CHAVE = 'ibnm_escala_vis';
const PADRAO: PreferenciasDaEscala = { filtro: 'proximas', modo: 'cartoes' };

export const preferenciasNoAparelho: PreferenciasGuardadas = {
  ler() {
    try {
      return { ...PADRAO, ...(JSON.parse(localStorage.getItem(CHAVE) || '{}') as Partial<PreferenciasDaEscala>) };
    } catch {
      return { ...PADRAO };
    }
  },
  salvar(preferencias) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(preferencias));
    } catch {
      /* sem espaço: vale só nesta sessão */
    }
  },
};

export const presencasNoAppAntigo: Presencas = {
  de(email) {
    const p = presencaNaSemana(email);
    if (!p || (p.status !== 'confirmado' && p.status !== 'ausente')) return null;
    return { status: p.status as StatusDePresenca, obs: p.obs };
  },
  confirmar: confirmarPresencaNaEscala,
};

export const servicosDoAppAntigo: ServicosDaEscala = {
  importarPlanilha: importarPlanilhaDaEscala,
  ehAdministradorPrincipal,
  formatarNome: formatarNomeProprio,
};
