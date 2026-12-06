/**
 * TELA DE PERFIL (React)
 * Foto, dados/função, tamanho da letra, modo escuro, segurança, notificações
 * e versão. Reaproveita as classes visuais da casca (.card, .perfil-*, .fs-*)
 * para ficar idêntica à versão antiga. A troca de senha ainda abre a janela
 * do app antigo (login/segurança seguem no legado).
 */
import { useRef, useState, type ChangeEvent } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import '@/compartilhado/apresentacao/estilos/tema.css';
import type { CasosDeUsoDoPerfil } from '../aplicacao/casosDeUsoDoPerfil';
import { formatarNascimento, funcoesDoUsuario } from '../dominio/perfil';
import type { DadosDoPerfil } from '../dominio/tipos';
import { ProvedorDoPerfil, usarPerfil } from './contexto';
import { JanelaEditarPerfil } from './janelas/JanelaEditarPerfil';
import './perfil.css';

function ConteudoDaTela() {
  const casos = usarPerfil();
  const [usuario, setUsuario] = useState(() => casos.usuario());
  const [editando, setEditando] = useState(false);
  const [escuro, setEscuro] = useState(() => casos.temaEscuroAtivo());
  const [fonte, setFonte] = useState(() => casos.escalaDaFonte());
  const galeriaRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  if (!usuario) return <div className="card">Faça login para ver o seu perfil.</div>;

  const permissao = casos.permissaoDeNotificacao();
  const funcoes = funcoesDoUsuario(usuario.vocal, usuario.instr);
  const versao = casos.versao();

  function recarregar() {
    const u = casos.usuario();
    setUsuario(u ? { ...u } : null);
  }

  async function aoEscolherFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!arquivo) return;
    try {
      await casos.enviarFoto(arquivo);
      recarregar();
      mostrarAviso('Foto atualizada!');
    } catch (erro) {
      mostrarAviso(`Erro ao enviar foto: ${(erro as Error).message}`);
    }
  }

  async function removerFoto() {
    try {
      await casos.removerFoto();
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  async function salvar(dados: DadosDoPerfil) {
    setEditando(false);
    try {
      await casos.salvarDados(dados);
      recarregar();
      mostrarAviso('Perfil atualizado!');
    } catch (erro) {
      mostrarAviso(`Erro ao salvar: ${(erro as Error).message}`);
    }
  }

  function alternarTema() {
    casos.alternarTema();
    setEscuro(casos.temaEscuroAtivo());
  }

  function mudarFonte(valor: number) {
    setFonte(valor);
    casos.definirEscalaDaFonte(valor);
  }

  return (
    <>
      <div className="page-ttl">
        👤 Meu Perfil {usuario.admin && <span className="admin-tag">ADM</span>}
      </div>

      <div className="card">
        <div className="perfil-top">
          <img className="perfil-foto" src={usuario.foto || casos.avatarPadrao()} alt="Sua foto" />
          <div className="perfil-nome">{usuario.nome}</div>
          <div style={{ fontSize: 13, color: '#789' }}>{usuario.email}</div>
          <div className="foto-acts">
            <button className="mini-btn" onClick={() => galeriaRef.current?.click()}>
              🖼️ Galeria
            </button>
            <button className="mini-btn" onClick={() => cameraRef.current?.click()}>
              📷 Câmera
            </button>
            {usuario.foto && (
              <button className="mini-btn sec" onClick={removerFoto}>
                Remover
              </button>
            )}
          </div>
          <input ref={galeriaRef} type="file" accept="image/*" className="hidden" onChange={aoEscolherFoto} />
          <input ref={cameraRef} type="file" accept="image/*" capture="user" className="hidden" onChange={aoEscolherFoto} />
        </div>
      </div>

      <div className="card">
        <h3>Meus dados</h3>
        <div className="info-row">
          <span className="k">Nascimento</span>
          <span className="v">{formatarNascimento(usuario.nasc)}</span>
        </div>
        <div className="info-row">
          <span className="k">Telefone</span>
          <span className="v">
            {usuario.tel || '—'} {usuario.wpp ? '📱' : ''}
          </span>
        </div>
        <div className="info-row">
          <span className="k">WhatsApp</span>
          <span className="v">{usuario.wpp ? 'Sim' : 'Não'}</span>
        </div>
        <div style={{ marginTop: 10 }}>
          <div className="k" style={{ fontSize: 13, marginBottom: 6, color: '#789', fontWeight: 600 }}>
            Função no Ministério
          </div>
          {funcoes.length ? (
            funcoes.map((f) => (
              <span key={f} className="pill">
                {f}
              </span>
            ))
          ) : (
            <span style={{ color: '#aab', fontSize: 13 }}>Não informada</span>
          )}
        </div>
        <button className="mini-btn" style={{ marginTop: 14 }} onClick={() => setEditando(true)}>
          ✏️ Editar dados / função
        </button>
      </div>

      <div className="card">
        <h3>🔤 Tamanho da letra do app</h3>
        <p style={{ fontSize: 13, color: '#789', marginBottom: 10 }}>
          Ajuste o tamanho do texto em todo o aplicativo. A prévia abaixo mostra como vai ficar.
        </p>
        <div className="fs-prev" style={{ fontSize: (16 * fonte) / 100 }}>
          Louvai ao Senhor com alegria 🎶
        </div>
        <input
          type="range"
          className="fs-slider"
          min={100}
          max={150}
          step={5}
          value={fonte}
          onChange={(e) => mudarFonte(Number(e.target.value))}
        />
        <div className="fs-row">
          <span>A</span>
          <b>{fonte}%</b>
          <span style={{ fontSize: 20 }}>A</span>
        </div>
      </div>

      <div className="card">
        <h3>🌑 Modo escuro</h3>
        <p style={{ fontSize: 13, color: '#789', marginBottom: 10 }}>Conforto para a noite — o app lembra sua escolha.</p>
        <button className="mini-btn" onClick={alternarTema}>
          {escuro ? '☀️ Modo claro' : '🌙 Modo escuro'}
        </button>
      </div>

      <div className="card">
        <h3>Segurança</h3>
        <button className="mini-btn" onClick={casos.abrirTrocaDeSenha}>
          🔒 Trocar senha
        </button>
        <p style={{ fontSize: 12, color: '#9aa', marginTop: 8 }}>A troca de senha exige confirmação por e-mail.</p>
      </div>

      <div className="card">
        <h3>Notificações do app</h3>
        <p style={{ fontSize: 12.5, color: '#556', marginBottom: 8 }}>Receba avisos de novo SETLIST, escala e culto ao vivo.</p>
        {permissao === 'granted' ? (
          <p style={{ fontSize: 12.5, color: 'var(--verde-claro)' }}>🔔 Notificações ativadas neste aparelho.</p>
        ) : permissao === 'unsupported' ? (
          <p style={{ fontSize: 12.5, color: '#9aa' }}>Notificações não suportadas neste navegador.</p>
        ) : (
          <button className="mini-btn" onClick={casos.pedirPermissaoDeNotificacao}>
            🔔 Ativar notificações neste aparelho
          </button>
        )}
      </div>

      {versao && (
        <div className="card">
          <h3>🔄 Versão do app</h3>
          <p style={{ fontSize: 13.5, color: '#334', marginBottom: 10 }}>
            Neste aparelho: <b>{versao}</b>
          </p>
          <button className="mini-btn" onClick={casos.atualizarApp}>
            🔄 Atualizar o app agora
          </button>
          <p style={{ fontSize: 11.5, color: '#7a8f86', marginTop: 8 }}>
            Use se alguma novidade ainda não apareceu. Não apaga seus dados nem o login.
          </p>
        </div>
      )}

      {editando && <JanelaEditarPerfil usuario={usuario} aoFechar={() => setEditando(false)} aoSalvar={salvar} />}
    </>
  );
}

export function TelaPerfil({ casosDeUso }: { casosDeUso: CasosDeUsoDoPerfil }) {
  return (
    <div className="page">
      <ProvedorDoPerfil casosDeUso={casosDeUso}>
        <ConteudoDaTela />
      </ProvedorDoPerfil>
    </div>
  );
}
