/**
 * CAMPO DE DINHEIRO (R$)
 * Os números entram da direita para a esquerda, como na maquininha:
 *   6 → R$ 0,06   ·   64 → R$ 0,64   ·   649 → R$ 6,49
 * O componente devolve o valor em reais (ex.: 6.49) pelo `aoMudar`.
 */
import { useState } from 'react';

const LIMITE_DE_DIGITOS = 11;

/** 649 centavos → "R$ 6,49"; 0 → "" (campo vazio). */
export function formatarCentavos(centavos: number): string {
  if (!centavos) return '';
  const reais = (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `R$ ${reais}`;
}

/** Pega só os dígitos do que foi digitado e transforma em centavos. */
export function textoParaCentavos(texto: string): number {
  const digitos = texto.replace(/\D/g, '').slice(0, LIMITE_DE_DIGITOS);
  return digitos ? Number(digitos) : 0;
}

interface PropriedadesDoCampoDinheiro {
  valorInicial?: number;
  aoMudar: (valorEmReais: number) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  id?: string;
}

export function CampoDinheiro({ valorInicial = 0, aoMudar, placeholder = 'Valor', className = 'ui-entrada', autoFocus, id }: PropriedadesDoCampoDinheiro) {
  const [centavos, setCentavos] = useState(Math.round(valorInicial * 100));

  function digitou(evento: React.ChangeEvent<HTMLInputElement>) {
    const novosCentavos = textoParaCentavos(evento.target.value);
    setCentavos(novosCentavos);
    aoMudar(novosCentavos / 100);
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      className={className}
      autoFocus={autoFocus}
      placeholder={`${placeholder} (R$ 0,00)`}
      value={formatarCentavos(centavos)}
      onChange={digitou}
    />
  );
}
