/** Configuração da doação guardada nas configurações do app (chave "financeiro_cfg"). */
import { lerConfiguracao, salvarConfiguracao } from '@/ponte/appAntigo';
import type { RepositorioDeConfiguracao } from '../aplicacao/portas';
import type { ConfiguracaoDaDoacao } from '../dominio/tipos';

const CHAVE_DA_CONFIGURACAO = 'financeiro_cfg';

export const configuracaoNoAppAntigo: RepositorioDeConfiguracao = {
  ler: () => lerConfiguracao<Partial<ConfiguracaoDaDoacao>>(CHAVE_DA_CONFIGURACAO),
  salvar: (configuracao) => salvarConfiguracao(CHAVE_DA_CONFIGURACAO, configuracao),
};
