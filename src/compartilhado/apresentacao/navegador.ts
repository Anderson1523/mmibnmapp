/**
 * AÇÕES DO NAVEGADOR (copiar, baixar arquivo, abrir link)
 * Ficam aqui para os componentes não precisarem saber esses detalhes.
 */

/** Copia um texto para a área de transferência do celular/computador. */
export function copiarTexto(texto: string): boolean {
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(texto).catch(() => {});
      return true;
    }
  } catch {
    /* tenta o jeito antigo abaixo */
  }
  try {
    const campo = document.createElement('textarea');
    campo.value = texto;
    campo.style.position = 'fixed';
    campo.style.opacity = '0';
    document.body.appendChild(campo);
    campo.select();
    document.execCommand('copy');
    campo.remove();
    return true;
  } catch {
    return false;
  }
}

/** Faz o navegador baixar um arquivo de texto (ex.: planilha CSV). */
export function baixarArquivoDeTexto(nomeDoArquivo: string, conteudo: string, tipo: string): void {
  const arquivo = new Blob([conteudo], { type: tipo });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = nomeDoArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

/** Abre um endereço em outra aba (ex.: conversa do WhatsApp). */
export function abrirEmNovaAba(endereco: string): void {
  try {
    window.open(endereco, '_blank', 'noopener');
  } catch {
    /* bloqueado pelo navegador: ignora */
  }
}

/** Pergunta "sim ou não" para a pessoa. */
export function confirmar(pergunta: string): boolean {
  return window.confirm(pergunta);
}
