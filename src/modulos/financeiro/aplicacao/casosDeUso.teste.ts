/** Testes dos casos de uso, com portas falsas (sem banco de verdade). */
import { describe, expect, it } from 'vitest';
import { CONFIGURACAO_VAZIA } from '../dominio/doacao';
import type { Doacao, Lancamento } from '../dominio/tipos';
import { criarPortasFalsas, USUARIO_DE_TESTE } from '../testes/portasFalsas';
import { criarCasosDeUsoDoFinanceiro } from './casosDeUsoDoFinanceiro';

const COPIA_E_COLA =
  '00020126580014br.gov.bcb.pix0136b5540cdc-c519-456a-9858-a7fafe3b86475204000053039865802BR5913WENDELL PC6009SAO PAULO62070503***63041D3D';

const DOACAO: Doacao = { id: 'd1', user_id: 'u1', nome: 'Ana', valor: 50, status: 'pendente', criado_em: '2026-11-20T10:00:00Z' };

describe('salvarLancamento', () => {
  it('lançamento novo é sempre SAÍDA e registra o autor', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoFinanceiro(portas);
    const resultado = await casos.salvarLancamento({ lancamentoAtual: null, descricao: ' Cabo P10 ', valor: 35, data: '2026-11-20', comprovante: null });
    expect(resultado).toEqual({ ok: true, valor: 'criado' });
    expect(portas.lancamentos.criar).toHaveBeenCalledWith(
      { tipo: 'saida', descricao: 'Cabo P10', valor: 35, data: '2026-11-20', anexo_url: '', anexo_drive: '' },
      USUARIO_DE_TESTE,
    );
  });

  it('ao editar, mantém o tipo e o comprovante antigo', async () => {
    const portas = criarPortasFalsas();
    const atual: Lancamento = { id: 'l1', tipo: 'entrada', descricao: 'Oferta', valor: 10, data: '2026-11-01', anexo_url: 'https://antigo', anexo_drive: 'https://drive/antigo' };
    await criarCasosDeUsoDoFinanceiro(portas).salvarLancamento({ lancamentoAtual: atual, descricao: 'Oferta', valor: 20, data: '2026-11-01', comprovante: null });
    expect(portas.lancamentos.atualizar).toHaveBeenCalledWith('l1', expect.objectContaining({ tipo: 'entrada', valor: 20, anexo_url: 'https://antigo' }));
  });

  it('comprovante novo vai para a pasta da saída, com cópia no Drive', async () => {
    const portas = criarPortasFalsas();
    const arquivo = new File(['x'], 'nota.jpg', { type: 'image/jpeg' });
    await criarCasosDeUsoDoFinanceiro(portas).salvarLancamento({ lancamentoAtual: null, descricao: 'Toner', valor: 80, data: '2026-11-20', comprovante: arquivo });
    expect(portas.arquivos.enviarComCopiaNoDrive).toHaveBeenCalledWith('financeiro/saidas', arquivo, 'Setor Financeiro/Saídas', expect.stringMatching(/^comprovante_saida_\d+\.jpg$/));
  });

  it('não salva nada quando falta informação', async () => {
    const portas = criarPortasFalsas();
    const resultado = await criarCasosDeUsoDoFinanceiro(portas).salvarLancamento({ lancamentoAtual: null, descricao: 'Toner', valor: 0, data: '2026-11-20', comprovante: null });
    expect(resultado).toEqual({ ok: false, mensagem: 'Informe um valor maior que zero.' });
    expect(portas.lancamentos.criar).not.toHaveBeenCalled();
  });
});

describe('doação', () => {
  it('"Já paguei" registra a doação na hora, com o código exato e o WhatsApp', async () => {
    const portas = criarPortasFalsas();
    const configuracao = { ...CONFIGURACAO_VAZIA, pix: COPIA_E_COLA, pix_copia: COPIA_E_COLA, wpp: '(85) 99979-4049' };
    const iniciada = criarCasosDeUsoDoFinanceiro(portas).iniciarDoacao({ valor: 25, configuracao });
    expect(portas.doacoes.registrar).toHaveBeenCalledWith({ valor: 25, codigoPix: COPIA_E_COLA }, USUARIO_DE_TESTE);
    expect(iniciada?.whatsapp?.numero).toBe('5585999794049');
    await expect(iniciada?.idDaDoacao).resolves.toBe('doacao-nova');
  });

  it('anexar exige o arquivo e liga o comprovante à doação', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoFinanceiro(portas);
    expect(await casos.anexarComprovanteDaDoacao({ idDaDoacao: Promise.resolve('d1'), arquivo: null })).toEqual({
      ok: false,
      mensagem: 'Anexe a foto do comprovante primeiro.',
    });
    await casos.anexarComprovanteDaDoacao({ idDaDoacao: Promise.resolve('d1'), arquivo: new File(['x'], 'c.jpg') });
    expect(portas.doacoes.anexarComprovante).toHaveBeenCalledWith('d1', 'https://falso/financeiro/doacoes/arquivo.jpg');
  });

  it('confirmar cria a ENTRADA no saldo com o nome do doador', async () => {
    const portas = criarPortasFalsas();
    expect(await criarCasosDeUsoDoFinanceiro(portas).confirmarDoacao(DOACAO)).toBe(true);
    expect(portas.doacoes.confirmar).toHaveBeenCalledWith(
      DOACAO,
      expect.objectContaining({ tipo: 'entrada', descricao: 'Doação — Ana', valor: 50, criado_por: 'u1' }),
      USUARIO_DE_TESTE,
    );
  });

  it('sem ninguém logado, não confirma', async () => {
    const portas = criarPortasFalsas({ usuario: null });
    expect(await criarCasosDeUsoDoFinanceiro(portas).confirmarDoacao(DOACAO)).toBe(false);
    expect(portas.doacoes.confirmar).not.toHaveBeenCalled();
  });
});

describe('configuração da doação', () => {
  it('salva o código PIX exatamente como colado e usa o nome do ADM', async () => {
    const portas = criarPortasFalsas();
    const nova = await criarCasosDeUsoDoFinanceiro(portas).salvarConfiguracaoDaDoacao({
      campos: { pix: COPIA_E_COLA, wpp: '', nome: '', cidade: 'Caucaia' },
      atual: CONFIGURACAO_VAZIA,
    });
    expect(nova.pix).toBe(COPIA_E_COLA);
    expect(nova.nome).toBe('WENDELL PEREIRA CARNEIRO');
    expect(portas.configuracao.salvar).toHaveBeenCalledWith(nova);
  });

  it('a foto do QR vai para a pasta pública pix_qr', async () => {
    const portas = criarPortasFalsas();
    const resultado = await criarCasosDeUsoDoFinanceiro(portas).trocarFotoDoQr({ arquivo: new File(['x'], 'qr.jpg'), atual: CONFIGURACAO_VAZIA });
    expect(portas.arquivos.enviar).toHaveBeenCalledWith('pix_qr', expect.any(File));
    expect(resultado.ok && resultado.valor.qr_img).toContain('pix_qr/');
  });
});

describe('planilha', () => {
  it('membro comum não pode baixar', () => {
    const casos = criarCasosDeUsoDoFinanceiro(criarPortasFalsas());
    expect(casos.gerarPlanilhaDoMes({ lancamentosDoMes: [], mes: '2026-11', podeCuidar: false })).toEqual({ ok: false, mensagem: 'Sem permissão.' });
  });
});
