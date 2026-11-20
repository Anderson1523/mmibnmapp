/**
 * REGRAS PARA MOSTRAR COMPROVANTES (fotos e PDFs anexados).
 * (Onde os arquivos ficam guardados é assunto da infraestrutura.)
 */

export function enderecoEhPdf(endereco: string): boolean {
  return /\.pdf(\?|$)/i.test(endereco);
}

/** Fotos do Google Drive não abrem direto numa <img>: usa a miniatura. */
export function enderecoParaMostrarFoto(endereco: string): string {
  const doDrive = endereco.match(/drive\.google\.com\/file\/d\/([-\w]+)/);
  return doDrive ? `https://drive.google.com/thumbnail?id=${doDrive[1]}&sz=w1200` : endereco;
}

/** Visualizador de PDF do Google, para abrir dentro da janela. */
export function enderecoDoVisualizadorDePdf(endereco: string): string {
  return `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(endereco)}`;
}
