/**
 * REPOSITÓRIO DE PERFIL — grava no Supabase (como o app antigo fazia).
 * Mantém o objeto do usuário e o menu do app antigo em sincronia, para que
 * nada "pisque" desatualizado enquanto o login ainda vive no legado.
 */
import {
  avatarPadrao,
  definirAvatarNoTopo,
  enfileirarMutacao,
  obterClienteSupabase,
  obterUsuarioAtual,
  reconstruirMenu,
} from '@/ponte/appAntigo';
import type { RepositorioDePerfil } from '../aplicacao/portas';

export const perfilNoAppAntigo: RepositorioDePerfil = {
  async salvarDados(dados) {
    const u = obterUsuarioAtual();
    if (!u) throw new Error('Nenhum usuário logado.');
    const payload = {
      nome: dados.nome,
      nasc: dados.nasc || null,
      tel: dados.tel,
      wpp: dados.wpp,
      vocal: dados.vocal,
      instr: dados.instr,
    };
    const sb = obterClienteSupabase();
    const { error } = await sb.from('perfis').update(payload).eq('id', u.id);
    if (error) enfileirarMutacao('perfilUpdate', [u.id, payload]);
    Object.assign(u, {
      nome: dados.nome,
      nasc: dados.nasc || '',
      tel: dados.tel,
      wpp: dados.wpp,
      vocal: dados.vocal,
      instr: dados.instr,
    });
    reconstruirMenu();
  },

  async enviarFoto(arquivo) {
    const u = obterUsuarioAtual();
    if (!u) throw new Error('Nenhum usuário logado.');
    const sb = obterClienteSupabase();
    const extensao = ((arquivo.name || '').split('.').pop() || 'jpg').toLowerCase();
    const caminho = `perfil/${u.id}_${Date.now()}.${extensao}`;
    const envio = await sb.storage.from('fotos').upload(caminho, arquivo, { upsert: true, contentType: arquivo.type });
    if (envio.error) throw new Error(envio.error.message);
    const url = sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
    await sb.from('perfis').update({ foto: url, foto_drive: '' }).eq('id', u.id);
    u.foto = url;
    definirAvatarNoTopo(url);
    reconstruirMenu();
    return url;
  },

  async removerFoto() {
    const u = obterUsuarioAtual();
    if (!u) throw new Error('Nenhum usuário logado.');
    const sb = obterClienteSupabase();
    await sb.from('perfis').update({ foto: '', foto_drive: '' }).eq('id', u.id);
    u.foto = '';
    definirAvatarNoTopo(avatarPadrao());
    reconstruirMenu();
  },
};
