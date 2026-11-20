/**
 * Categorias/tipos/estados personalizados, guardados nas configurações
 * do app (chave "inventario_listas").
 */
import { lerConfiguracao, salvarConfiguracao } from '@/ponte/appAntigo';
import type { RepositorioDeListas } from '../aplicacao/portas';
import type { ListasPersonalizadas } from '../dominio/tipos';

const CHAVE_DAS_LISTAS = 'inventario_listas';

export const listasNoAppAntigo: RepositorioDeListas = {
  ler: () => lerConfiguracao<ListasPersonalizadas>(CHAVE_DAS_LISTAS) || {},
  salvar: (listas) => salvarConfiguracao(CHAVE_DAS_LISTAS, listas),
};
