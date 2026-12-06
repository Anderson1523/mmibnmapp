/** APARÊNCIA (tema e tamanho da letra) — delega aos ajustes do app antigo. */
import { alternarTemaEscuro, definirEscalaDaFonte, escalaDaFonte, temaEscuroAtivo } from '@/ponte/appAntigo';
import type { Aparencia } from '../aplicacao/portas';

export const aparenciaDoAppAntigo: Aparencia = {
  temaEscuroAtivo,
  alternarTema: alternarTemaEscuro,
  escalaDaFonte,
  definirEscalaDaFonte,
};
