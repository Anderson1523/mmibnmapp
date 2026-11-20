/** Testes dos casos de uso da Academia, com portas falsas. */
import { describe, expect, it } from 'vitest';
import type { Material } from '../dominio/tipos';
import { criarPortasFalsas, USUARIO_DE_TESTE } from '../testes/portasFalsas';
import { criarCasosDeUsoDaAcademia } from './casosDeUsoDaAcademia';

const BASE = { materialAtual: null, secao: 'piano', titulo: 'Aula 1', descricao: '', materiais: [] as Material[] };

describe('salvarMaterial', () => {
  it('adiciona um material novo com a ordem no fim da seção', async () => {
    const existentes: Material[] = [{ id: 'a', secao: 'piano', tipo: 'link', titulo: 'X', url: 'https://x.com', ordem: 0 }];
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDaAcademia(portas);
    const r = await casos.salvarMaterial({ ...BASE, url: 'https://site.com/a', tipo: 'link', materiais: existentes });
    expect(r).toEqual({ ok: true, valor: 'adicionado' });
    expect(portas.materiais.inserir).toHaveBeenCalledWith(expect.objectContaining({ secao: 'piano', ordem: 1, created_by: USUARIO_DE_TESTE.id }));
  });

  it('recusa URL inválida', async () => {
    const casos = criarCasosDeUsoDaAcademia(criarPortasFalsas());
    expect(await casos.salvarMaterial({ ...BASE, url: 'abc', tipo: 'link' })).toEqual({ ok: false, mensagem: 'Informe uma URL válida (começando com https://).' });
  });

  it('recusa YouTube não reconhecido', async () => {
    const casos = criarCasosDeUsoDaAcademia(criarPortasFalsas());
    const r = await casos.salvarMaterial({ ...BASE, url: 'https://youtube.com/canal', tipo: 'youtube' });
    expect(r.ok).toBe(false);
  });

  it('ao editar, atualiza (não insere)', async () => {
    const portas = criarPortasFalsas();
    const atual: Material = { id: 'm9', secao: 'piano', tipo: 'link', titulo: 'Antigo', url: 'https://x.com', ordem: 0 };
    await criarCasosDeUsoDaAcademia(portas).salvarMaterial({ ...BASE, materialAtual: atual, url: 'https://novo.com/a', tipo: 'link' });
    expect(portas.materiais.atualizar).toHaveBeenCalledWith('m9', expect.objectContaining({ titulo: 'Aula 1' }));
    expect(portas.materiais.inserir).not.toHaveBeenCalled();
  });
});

describe('mover material', () => {
  it('troca a ordem de dois vizinhos da mesma seção', async () => {
    const materiais: Material[] = [
      { id: 'a', secao: 'piano', tipo: 'link', titulo: 'A', url: 'u', ordem: 0 },
      { id: 'b', secao: 'piano', tipo: 'link', titulo: 'B', url: 'u', ordem: 1 },
    ];
    const portas = criarPortasFalsas();
    await criarCasosDeUsoDaAcademia(portas).moverMaterial({ materiais, id: 'a', direcao: 1 });
    expect(portas.materiais.atualizar).toHaveBeenCalledWith('a', { ordem: 1 });
    expect(portas.materiais.atualizar).toHaveBeenCalledWith('b', { ordem: 0 });
  });
});

describe('Drive', () => {
  it('enviar devolve URL e tipo do arquivo', async () => {
    const casos = criarCasosDeUsoDaAcademia(criarPortasFalsas());
    const enviado = await casos.enviarArquivoAoDrive(new File(['x'], 'aula.mp4', { type: 'video/mp4' }));
    expect(enviado.tipo).toBe('video');
    expect(enviado.url).toContain('drive.google.com');
    expect(enviado.tituloSugerido).toBe('aula');
  });

  it('situação reflete desligado/desconectado/ok', () => {
    expect(criarCasosDeUsoDaAcademia(criarPortasFalsas({ driveLigado: false })).situacaoDoDrive()).toBe('desligado');
    expect(criarCasosDeUsoDaAcademia(criarPortasFalsas({ driveConectado: false })).situacaoDoDrive()).toBe('desconectado');
    expect(criarCasosDeUsoDaAcademia(criarPortasFalsas()).situacaoDoDrive()).toBe('ok');
  });
});

describe('permissão', () => {
  it('só ADM edita', () => {
    expect(criarCasosDeUsoDaAcademia(criarPortasFalsas({ ehAdmin: false })).podeEditarAcademia()).toBe(false);
    expect(criarCasosDeUsoDaAcademia(criarPortasFalsas({ ehAdmin: true })).podeEditarAcademia()).toBe(true);
  });
});
