import { describe, expect, it } from 'vitest';
import { criarPortasFalsas } from '../testes/portasFalsas';
import { criarCasosDeUsoDoPerfil } from './casosDeUsoDoPerfil';

const DADOS = { nome: 'Ana', nasc: '1990-05-21', tel: '11999998888', wpp: true, vocal: ['Tenor'], instr: [] };

describe('casos de uso do Perfil', () => {
  it('salva os dados pela porta do repositório', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    await casos.salvarDados(DADOS);
    expect(portas.registro.dadosSalvos).toEqual([DADOS]);
  });

  it('envia a foto e devolve a URL nova', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    const arquivo = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
    const url = await casos.enviarFoto(arquivo);
    expect(url).toBe('https://exemplo/foto.jpg');
    expect(portas.registro.fotosEnviadas).toHaveLength(1);
  });

  it('remove a foto', async () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    await casos.removerFoto();
    expect(portas.registro.fotoRemovida).toBe(1);
  });

  it('alterna o tema e lê o estado novo', () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    expect(casos.temaEscuroAtivo()).toBe(false);
    casos.alternarTema();
    expect(casos.temaEscuroAtivo()).toBe(true);
  });

  it('define o tamanho da letra', () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    casos.definirEscalaDaFonte(130);
    expect(casos.escalaDaFonte()).toBe(130);
    expect(portas.registro.fontes).toEqual([130]);
  });

  it('delega notificação, senha e atualização à casca', () => {
    const portas = criarPortasFalsas();
    const casos = criarCasosDeUsoDoPerfil(portas);
    casos.pedirPermissaoDeNotificacao();
    casos.abrirTrocaDeSenha();
    casos.atualizarApp();
    expect(portas.registro.permissaoPedida).toBe(1);
    expect(portas.registro.senhaAberta).toBe(1);
    expect(portas.registro.appAtualizado).toBe(1);
    expect(casos.versao()).toBe('v147');
  });
});
