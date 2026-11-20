/**
 * BOTÕES PADRÃO DO APP
 *   <Botao variante="principal" icone="presente">Doar</Botao>
 *   <BotaoIcone icone="lixeira" rotulo="Excluir" onClick={...} />
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icone, type NomeDoIcone } from './Icone';

type Variante = 'principal' | 'marca' | 'secundario' | 'perigo';

interface PropriedadesDoBotao extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  icone?: NomeDoIcone;
  largo?: boolean;
  children: ReactNode;
}

export function Botao({ variante = 'secundario', icone, largo, className, children, type = 'button', ...resto }: PropriedadesDoBotao) {
  const classes = ['ui-botao', `ui-botao--${variante}`, largo ? 'ui-botao--largo' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} {...resto}>
      {icone && <Icone nome={icone} />}
      {children}
    </button>
  );
}

interface PropriedadesDoBotaoIcone extends ButtonHTMLAttributes<HTMLButtonElement> {
  icone: NomeDoIcone;
  /** Texto lido pelo leitor de tela e mostrado ao passar o mouse. */
  rotulo: string;
  tom?: 'neutro' | 'positivo' | 'negativo';
}

export function BotaoIcone({ icone, rotulo, tom = 'neutro', className, type = 'button', ...resto }: PropriedadesDoBotaoIcone) {
  const classes = ['ui-botao-icone', tom !== 'neutro' ? `ui-botao-icone--${tom}` : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <button type={type} className={classes} aria-label={rotulo} title={rotulo} {...resto}>
      <Icone nome={icone} />
    </button>
  );
}
