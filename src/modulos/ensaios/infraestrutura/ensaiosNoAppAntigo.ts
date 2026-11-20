/**
 * Ensaios guardados na configuração do app (chave "ensaios"),
 * que o app antigo sincroniza com o banco.
 */
import { lerConfiguracao, salvarConfiguracao } from '@/ponte/appAntigo';
import type { RepositorioDeEnsaios } from '../aplicacao/portas';
import type { Ensaio } from '../dominio/tipos';

const CHAVE_DOS_ENSAIOS = 'ensaios';

export const ensaiosNoAppAntigo: RepositorioDeEnsaios = {
  ler: () => {
    const guardado = lerConfiguracao<Ensaio[]>(CHAVE_DOS_ENSAIOS);
    return Array.isArray(guardado) ? guardado : [];
  },
  salvar: (ensaios) => salvarConfiguracao(CHAVE_DOS_ENSAIOS, ensaios),
};
