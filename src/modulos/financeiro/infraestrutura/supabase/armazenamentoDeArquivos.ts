/** Fotos e PDFs (comprovantes, QR Code) no Supabase Storage. */
import { ehArquivoPdf } from '@/compartilhado/dominio/arquivos';
import { enviarArquivoComCopiaNoDrive, obterClienteSupabase, reduzirImagem } from '@/ponte/appAntigo';
import type { ArmazenamentoDeArquivos } from '../../aplicacao/portas';
import { caminhoDoComprovantePrivado } from './caminhosNoSupabase';
import { ESPACO_DE_ANEXOS, ESPACO_PRIVADO, falharSeDeuErro } from './comum';

const UM_ANO_EM_SEGUNDOS = '31536000';
const UMA_HORA_EM_SEGUNDOS = 3600;

/** Nome único para o arquivo: hora atual + letras aleatórias. */
function nomeUnico(pdf: boolean): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 7)}${pdf ? '.pdf' : '.jpg'}`;
}

export const armazenamentoDeArquivos: ArmazenamentoDeArquivos = {
  async enviar(pasta, arquivo) {
    const pdf = ehArquivoPdf(arquivo);
    const conteudo = pdf ? arquivo : await reduzirImagem(arquivo, 1600, 0.8);
    const caminho = `${pasta}/${nomeUnico(pdf)}`;
    const espaco = obterClienteSupabase().storage.from(ESPACO_DE_ANEXOS);
    falharSeDeuErro(
      await espaco.upload(caminho, conteudo, {
        contentType: pdf ? 'application/pdf' : 'image/jpeg',
        cacheControl: UM_ANO_EM_SEGUNDOS,
      }),
    );
    return espaco.getPublicUrl(caminho).data.publicUrl;
  },

  enviarComCopiaNoDrive(pasta, arquivo, pastaNoDrive, nomeDoArquivo) {
    return enviarArquivoComCopiaNoDrive(pasta, arquivo, nomeDoArquivo, pastaNoDrive);
  },

  async enderecoParaAbrir(endereco) {
    const caminhoPrivado = caminhoDoComprovantePrivado(endereco);
    if (!caminhoPrivado) return endereco;
    const link = await obterClienteSupabase().storage.from(ESPACO_PRIVADO).createSignedUrl(caminhoPrivado, UMA_HORA_EM_SEGUNDOS);
    falharSeDeuErro(link);
    return link.data!.signedUrl;
  },
};
