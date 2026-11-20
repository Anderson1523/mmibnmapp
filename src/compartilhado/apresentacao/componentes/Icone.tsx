/**
 * ÍCONES — desenhos simples em SVG, que seguem a cor do texto.
 * Uso: <Icone nome="lixeira" />
 */
const DESENHOS = {
  'seta-cima': 'M12 19V5M5 12l7-7 7 7',
  'seta-baixo': 'M12 5v14M5 12l7 7 7-7',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  lapis: 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4',
  lixeira: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  check: 'M5 12.5l4.5 4.5L19 7',
  fechar: 'M6 6l12 12M18 6L6 18',
  baixar: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  presente: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1.5-3-5-3-5-1s5 1 5 1zm0 0c1.5-3 5-3 5-1s-5 1-5 1z',
  clipe: 'M15.5 7.5l-6.8 6.8a2 2 0 002.8 2.8l7.1-7.1a4 4 0 00-5.7-5.7L5.8 11.4a6 6 0 008.5 8.5L20 14',
  engrenagem: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  grafico: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  documento: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
  lupa: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  pacote: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  historico: 'M3 3v6h6M3.5 9a9 9 0 1 0 2.3-3.3L3 9M12 7v5l4 2',
} as const;

export type NomeDoIcone = keyof typeof DESENHOS;

export function Icone({ nome, tamanho = 18 }: { nome: NomeDoIcone; tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={DESENHOS[nome]} />
    </svg>
  );
}
