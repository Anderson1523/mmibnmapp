import { describe, expect, it } from 'vitest';
import { formatarNascimento, funcoesDoUsuario, mascararTelefone, normalizarEscalaDaFonte, rotuloDaFuncao } from './perfil';

describe('rotuloDaFuncao', () => {
  it('só a Mesa de som ganha ícone', () => {
    expect(rotuloDaFuncao('Mesa de som')).toBe('🎛️ Mesa de som');
    expect(rotuloDaFuncao('Violão')).toBe('Violão');
  });
});

describe('funcoesDoUsuario', () => {
  it('prefixa voz com microfone e instrumento com violão', () => {
    expect(funcoesDoUsuario(['Tenor'], ['Piano'])).toEqual(['🎤 Tenor', '🎸 Piano']);
  });
  it('aceita listas vazias ou ausentes', () => {
    expect(funcoesDoUsuario()).toEqual([]);
    expect(funcoesDoUsuario([], [])).toEqual([]);
  });
});

describe('formatarNascimento', () => {
  it('inverte a data ISO para o formato brasileiro', () => {
    expect(formatarNascimento('1990-05-21')).toBe('21/05/1990');
  });
  it('vazio vira travessão', () => {
    expect(formatarNascimento('')).toBe('—');
    expect(formatarNascimento(undefined)).toBe('—');
  });
});

describe('mascararTelefone', () => {
  it('formata um celular completo', () => {
    expect(mascararTelefone('11987654321')).toBe('( 11 ) 98765-4321');
  });
  it('formata parcialmente conforme digita', () => {
    expect(mascararTelefone('11')).toBe('( 11 ) ');
    expect(mascararTelefone('119')).toBe('( 11 ) 9');
  });
  it('ignora não-dígitos e corta em 11', () => {
    expect(mascararTelefone('(11) 9')).toBe('( 11 ) 9');
    expect(mascararTelefone('1198765432199')).toBe('( 11 ) 98765-4321');
  });
});

describe('normalizarEscalaDaFonte', () => {
  it('prende o valor entre 100 e 150', () => {
    expect(normalizarEscalaDaFonte(90)).toBe(100);
    expect(normalizarEscalaDaFonte(130)).toBe(130);
    expect(normalizarEscalaDaFonte(200)).toBe(150);
  });
  it('arredonda e trata valores inválidos', () => {
    expect(normalizarEscalaDaFonte(122.4)).toBe(122);
    expect(normalizarEscalaDaFonte(NaN)).toBe(100);
  });
});
