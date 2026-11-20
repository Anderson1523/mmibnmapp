import { describe, expect, it } from 'vitest';
import {
  CONFIGURACAO_VAZIA,
  codigoParaDoar,
  ehCodigoCopiaECola,
  enderecoDoQrCode,
  montarConfiguracaoParaSalvar,
  normalizarWhatsapp,
} from './doacao';

const COPIA_E_COLA =
  '00020126580014br.gov.bcb.pix0136b5540cdc-c519-456a-9858-a7fafe3b86475204000053039865802BR5913WENDELL PC6009SAO PAULO62070503***63041D3D';

describe('configuração da doação', () => {
  it('guarda o código PIX EXATAMENTE como foi colado (sem reduzir)', () => {
    const salva = montarConfiguracaoParaSalvar(
      { pix: COPIA_E_COLA, wpp: '85999794049', nome: '', cidade: 'Caucaia' },
      CONFIGURACAO_VAZIA,
      'WENDELL PEREIRA CARNEIRO',
    );
    expect(salva.pix).toBe(COPIA_E_COLA);
    expect(salva.pix_copia).toBe(COPIA_E_COLA);
  });

  it('usa o nome do ADM quando o nome do recebedor fica vazio', () => {
    const salva = montarConfiguracaoParaSalvar({ pix: 'chave@pix.com', wpp: '', nome: '  ', cidade: '' }, CONFIGURACAO_VAZIA, 'ADAIAS');
    expect(salva.nome).toBe('ADAIAS');
  });

  it('salvar de novo não altera o código', () => {
    const primeira = montarConfiguracaoParaSalvar({ pix: COPIA_E_COLA, wpp: '', nome: 'X', cidade: '' }, CONFIGURACAO_VAZIA, 'X');
    const segunda = montarConfiguracaoParaSalvar(
      { pix: primeira.pix, wpp: primeira.wpp, nome: primeira.nome, cidade: primeira.cidade },
      primeira,
      'X',
    );
    expect(segunda.pix).toBe(COPIA_E_COLA);
  });

  it('mantém a foto do QR que já estava salva', () => {
    const salva = montarConfiguracaoParaSalvar(
      { pix: 'chave', wpp: '', nome: 'X', cidade: '' },
      { ...CONFIGURACAO_VAZIA, qr_img: 'https://foto/qr.jpg' },
      'X',
    );
    expect(salva.qr_img).toBe('https://foto/qr.jpg');
  });

  it('uma chave simples não é tratada como copia-e-cola', () => {
    expect(ehCodigoCopiaECola('email@exemplo.com')).toBe(false);
    expect(ehCodigoCopiaECola(COPIA_E_COLA)).toBe(true);
  });
});

describe('tela de doar', () => {
  it('copia o código EXATO salvo, sem valor embutido', () => {
    expect(codigoParaDoar({ ...CONFIGURACAO_VAZIA, pix: COPIA_E_COLA, pix_copia: COPIA_E_COLA })).toBe(COPIA_E_COLA);
  });

  it('mostra a foto do QR enviada pelo ADM quando existe', () => {
    expect(enderecoDoQrCode({ ...CONFIGURACAO_VAZIA, pix: 'x', qr_img: 'https://foto/qr.jpg' })).toBe('https://foto/qr.jpg');
  });

  it('gera um QR na hora quando o ADM não enviou foto', () => {
    expect(enderecoDoQrCode({ ...CONFIGURACAO_VAZIA, pix: 'chave' })).toContain('api.qrserver.com');
  });
});

describe('WhatsApp', () => {
  it('coloca o 55 do Brasil quando falta', () => {
    expect(normalizarWhatsapp('(85) 99979-4049')).toBe('5585999794049');
    expect(normalizarWhatsapp('5585999794049')).toBe('5585999794049');
    expect(normalizarWhatsapp('')).toBe('');
  });
});
