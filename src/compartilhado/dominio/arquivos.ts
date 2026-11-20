/** O arquivo escolhido é um PDF? (olha o tipo e a extensão do nome) */
export function ehArquivoPdf(arquivo: { type?: string; name?: string } | null | undefined): boolean {
  if (!arquivo) return false;
  return /pdf/i.test(arquivo.type || '') || /\.pdf$/i.test(arquivo.name || '');
}
