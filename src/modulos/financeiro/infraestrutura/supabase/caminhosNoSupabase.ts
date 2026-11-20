/**
 * CAMINHOS DOS ARQUIVOS NO SUPABASE
 * Comprovantes do financeiro ficam no espaço PRIVADO "comprovantes".
 * O endereço guardado no banco tem a marca /__priv__/ e, na hora de ver,
 * o app gera um link temporário.
 */
const MARCA_DE_PRIVADO = '/storage/v1/object/public/anexos/__priv__/';

/** Se o endereço é de um comprovante privado, devolve o caminho dele. */
export function caminhoDoComprovantePrivado(endereco: string | null | undefined): string {
  const texto = String(endereco || '');
  const posicao = texto.indexOf(MARCA_DE_PRIVADO);
  return posicao >= 0 ? texto.slice(posicao + MARCA_DE_PRIVADO.length).split('?')[0] : '';
}

/** Se o arquivo está no espaço público "anexos", devolve o caminho dele. */
export function caminhoNoEspacoPublico(endereco: string | null | undefined): string {
  const encontrado = String(endereco || '').match(/\/storage\/v1\/object\/public\/anexos\/([^?]+)/);
  return encontrado ? decodeURIComponent(encontrado[1]) : '';
}
