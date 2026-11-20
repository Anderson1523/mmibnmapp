/**
 * JANELA DE MATERIAL — o ADM cadastra ou edita um material.
 * Pode colar uma URL (o tipo é descoberto sozinho) ou enviar um arquivo
 * direto para o Google Drive do ministério.
 */
import { useRef, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { Janela } from '@/compartilhado/apresentacao/componentes/Janela';
import { detectarTipoPelaUrl } from '../../dominio/material';
import type { Material, Secao, TipoDeMaterial } from '../../dominio/tipos';
import { usarAcademia } from '../contexto';

const TIPOS: { tipo: TipoDeMaterial; rotulo: string }[] = [
  { tipo: 'youtube', rotulo: '▶ YouTube' },
  { tipo: 'pdf', rotulo: '📄 PDF' },
  { tipo: 'link', rotulo: '🔗 Link' },
  { tipo: 'video', rotulo: '🎬 Vídeo' },
  { tipo: 'audio', rotulo: '🎧 Áudio' },
];

interface PropriedadesDaJanelaDeMaterial {
  materialAtual: Material | null;
  secao: Secao;
  materiais: Material[];
  aoFechar: () => void;
  aoSalvar: () => void;
}

export function JanelaDeMaterial({ materialAtual, secao, materiais, aoFechar, aoSalvar }: PropriedadesDaJanelaDeMaterial) {
  const casos = usarAcademia();
  const editando = !!materialAtual;
  const [titulo, setTitulo] = useState(materialAtual?.titulo ?? '');
  const [descricao, setDescricao] = useState(materialAtual?.descricao ?? '');
  const [url, setUrl] = useState(materialAtual?.url ?? '');
  const [tipo, setTipo] = useState<TipoDeMaterial>(materialAtual?.tipo ?? 'link');
  const [nota, setNota] = useState('');
  const [salvando, setSalvando] = useState(false);
  const inputArquivo = useRef<HTMLInputElement>(null);

  function urlMudou(novaUrl: string) {
    setUrl(novaUrl);
    if (novaUrl.trim()) setTipo(detectarTipoPelaUrl(novaUrl));
  }

  async function clicarEnviarArquivo() {
    const situacao = casos.situacaoDoDrive();
    if (situacao === 'desligado') return mostrarAviso('Configure o Google Drive no Painel do ADM para enviar arquivos.');
    if (situacao === 'desconectado') {
      const conectou = await casos.conectarAoDrive();
      if (conectou) mostrarAviso('Conectado! Toque de novo em "Enviar arquivo".');
      return;
    }
    inputArquivo.current?.click();
  }

  async function arquivoEscolhido(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!arquivo) return;
    setNota(`Enviando ${arquivo.name} ao Google Drive... 0%`);
    try {
      const enviado = await casos.enviarArquivoAoDrive(arquivo, (fracao) => setNota(`Enviando ${arquivo.name} ao Google Drive... ${Math.round(fracao * 100)}%`));
      setUrl(enviado.url);
      setTipo(enviado.tipo);
      if (!titulo.trim()) setTitulo(enviado.tituloSugerido);
      setNota('✅ Arquivo enviado! O link já está preenchido — é só salvar.');
    } catch (erro) {
      setNota(`❌ Erro no upload: ${(erro as Error).message}`);
    }
  }

  async function salvar() {
    setSalvando(true);
    try {
      const resultado = await casos.salvarMaterial({ materialAtual, secao: secao.id, titulo, descricao, url, tipo, materiais });
      if (!resultado.ok) {
        mostrarAviso(resultado.mensagem);
        setSalvando(false);
        return;
      }
      mostrarAviso(resultado.valor === 'atualizado' ? 'Material atualizado!' : 'Material adicionado! 🎓');
      aoSalvar();
      aoFechar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
      setSalvando(false);
    }
  }

  return (
    <Janela
      titulo={`${editando ? 'Editar' : 'Novo'} material — ${secao.nome}`}
      aoFechar={aoFechar}
      travada
      botoes={
        <>
          <Botao variante="secundario" onClick={aoFechar}>Cancelar</Botao>
          <Botao variante="principal" onClick={salvar} disabled={salvando}>{salvando ? 'Salvando…' : editando ? 'Salvar' : 'Adicionar'}</Botao>
        </>
      }
    >
      <p className="ac-nota">O material fica visível para <b>todos</b> os usuários; somente o ADM pode editar.</p>

      <label className="ui-campo">
        <span className="ui-campo__rotulo">Título *</span>
        <input className="ui-entrada" placeholder="Ex.: Aula 1 — Postura vocal" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </label>

      <label className="ui-campo">
        <span className="ui-campo__rotulo">Descrição</span>
        <textarea className="ui-entrada" rows={2} placeholder="Descrição curta (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>

      <div className="ui-campo">
        <span className="ui-campo__rotulo">Tipo</span>
        <div className="ac-chips">
          {TIPOS.map((opcao) => (
            <button key={opcao.tipo} type="button" className="ac-chip" aria-pressed={tipo === opcao.tipo} onClick={() => setTipo(opcao.tipo)}>
              {opcao.rotulo}
            </button>
          ))}
        </div>
      </div>

      <label className="ui-campo">
        <span className="ui-campo__rotulo">Endereço (URL) *</span>
        <input className="ui-entrada" placeholder="https://..." inputMode="url" autoComplete="off" spellCheck={false} value={url} onChange={(e) => urlMudou(e.target.value)} />
      </label>

      <Botao variante="secundario" icone="baixar" onClick={clicarEnviarArquivo}>Enviar arquivo (vídeo, PDF ou áudio)</Botao>
      <input ref={inputArquivo} type="file" hidden accept="video/*,audio/*,application/pdf,.pdf,.mp3,.m4a,.wav,.mp4,.mov" onChange={arquivoEscolhido} />
      <p className="ac-nota">
        {nota ||
          (casos.situacaoDoDrive() === 'desligado'
            ? 'Para enviar arquivos, configure o Google Drive no Painel do ADM. Enquanto isso, use uma URL.'
            : 'Vídeos, PDFs e áudios vão para o Google Drive (pasta "MM IBNM - Academia") e aparecem aqui para todos.')}
      </p>
    </Janela>
  );
}
