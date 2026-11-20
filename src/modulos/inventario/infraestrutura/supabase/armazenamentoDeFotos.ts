/** Fotos dos equipamentos: vão para o app e para o Drive do ADM. */
import { enviarArquivoComCopiaNoDrive } from '@/ponte/appAntigo';
import type { ArmazenamentoDeFotos } from '../../aplicacao/portas';

export const armazenamentoDeFotos: ArmazenamentoDeFotos = {
  enviarComCopiaNoDrive(pasta, arquivo, pastaNoDrive, nomeDoArquivo) {
    return enviarArquivoComCopiaNoDrive(pasta, arquivo, nomeDoArquivo, pastaNoDrive);
  },
};
