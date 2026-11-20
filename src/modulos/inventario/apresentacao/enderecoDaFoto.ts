/**
 * Endereço para mostrar a foto de um equipamento.
 * Fotos do Google Drive não abrem direto numa <img>: usamos a miniatura.
 */
export function enderecoDaMiniatura(foto: string | null | undefined, largura = 400): string {
  if (!foto) return '';
  const doDrive = String(foto).match(/drive\.google\.com\/file\/d\/([-\w]+)/);
  return doDrive ? `https://drive.google.com/thumbnail?id=${doDrive[1]}&sz=w${largura}` : foto;
}
