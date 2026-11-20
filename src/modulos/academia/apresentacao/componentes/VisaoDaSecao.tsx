/** VISÃO DA SEÇÃO — lista de materiais e, para o ADM, adicionar/importar. */
import { useRef, useState } from 'react';
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import { Botao } from '@/compartilhado/apresentacao/componentes/Botao';
import { TAMANHO_MAXIMO } from '../../aplicacao/casos-de-uso/enviarArquivoAoDrive';
import { materiaisDaSecao } from '../../dominio/material';
import type { Material, Secao } from '../../dominio/tipos';
import { usarAcademia } from '../contexto';
import { INFO_DO_TIPO } from '../tipoInfo';
import { ItemDeMaterial } from './ItemDeMaterial';

interface PropriedadesDaVisaoDaSecao {
  secao: Secao;
  materiais: Material[];
  ehAdmin: boolean;
  aoVoltar: () => void;
  aoNovo: () => void;
  aoEditar: (material: Material) => void;
  aoRemover: (material: Material) => void;
  recarregar: () => void;
}

export function VisaoDaSecao({ secao, materiais, ehAdmin, aoVoltar, aoNovo, aoEditar, aoRemover, recarregar }: PropriedadesDaVisaoDaSecao) {
  const casos = usarAcademia();
  const itens = materiaisDaSecao(materiais, secao.id);
  const inputImportar = useRef<HTMLInputElement>(null);
  const [progresso, setProgresso] = useState<string[]>([]);

  async function mover(material: Material, direcao: -1 | 1) {
    try {
      await casos.moverMaterial({ materiais, id: material.id, direcao });
      recarregar();
    } catch (erro) {
      mostrarAviso(`Erro: ${(erro as Error).message}`);
    }
  }

  async function clicarImportar() {
    const situacao = casos.situacaoDoDrive();
    if (situacao === 'desligado') return mostrarAviso('Configure o Google Drive no Painel do ADM para importar arquivos.');
    if (situacao === 'desconectado') {
      const conectou = await casos.conectarAoDrive();
      if (conectou) mostrarAviso('Conectado ao Drive! Toque de novo em "Importar arquivos".');
      return;
    }
    inputImportar.current?.click();
  }

  async function importarArquivos(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = [...(evento.target.files || [])];
    evento.target.value = '';
    if (!arquivos.length) return;

    const linhas: string[] = arquivos.map((arquivo) => `⏳ ${arquivo.name}`);
    setProgresso([...linhas]);
    let enviados = 0;

    for (let i = 0; i < arquivos.length; i++) {
      const arquivo = arquivos[i];
      if (arquivo.size > TAMANHO_MAXIMO) {
        linhas[i] = `⚠️ ${arquivo.name} — maior que 1 GB`;
        setProgresso([...linhas]);
        continue;
      }
      try {
        const enviado = await casos.enviarArquivoAoDrive(arquivo, (fracao) => {
          linhas[i] = `⏳ ${arquivo.name} — ${Math.round(fracao * 100)}%`;
          setProgresso([...linhas]);
        });
        if (enviado.tipo === 'link') {
          linhas[i] = `⚠️ ${arquivo.name} — tipo de arquivo não aceito`;
          setProgresso([...linhas]);
          continue;
        }
        const salvo = await casos.salvarMaterial({ materialAtual: null, secao: secao.id, titulo: enviado.tituloSugerido, descricao: '', url: enviado.url, tipo: enviado.tipo, materiais });
        if (!salvo.ok) {
          linhas[i] = `❌ ${arquivo.name} — ${salvo.mensagem}`;
        } else {
          enviados += 1;
          linhas[i] = `✅ ${enviado.tituloSugerido} (${INFO_DO_TIPO[enviado.tipo].rotulo})`;
        }
      } catch (erro) {
        linhas[i] = `❌ ${arquivo.name} — ${(erro as Error).message}`;
      }
      setProgresso([...linhas]);
    }

    if (enviados) {
      mostrarAviso(`${enviados} arquivo(s) importado(s)! Toque em ✎ para mudar título ou descrição.`);
      setTimeout(recarregar, 1200);
    }
  }

  return (
    <div className="ac-tela">
      <div>
        <Botao variante="secundario" onClick={aoVoltar}>‹ Academia</Botao>
      </div>
      <div className="ac-secao-topo">
        <h1 className="ac-secao-titulo">{secao.icone} {secao.nome}</h1>
        {!!itens.length && <p className="ac-intro">{itens.length} material{itens.length > 1 ? 'is' : ''} disponível{itens.length > 1 ? 'eis' : ''}</p>}
      </div>

      {ehAdmin && (
        <div className="ac-secao-topo">
          <div className="ac-adm">
            <Botao variante="marca" icone="mais" onClick={aoNovo}>Adicionar material</Botao>
            <Botao variante="secundario" icone="baixar" onClick={clicarImportar}>Importar arquivos</Botao>
            <input
              ref={inputImportar}
              type="file"
              multiple
              hidden
              accept="video/*,audio/*,application/pdf,.pdf,.mp3,.m4a,.wav,.ogg,.aac,.mp4,.mov,.m4v,.webm"
              onChange={importarArquivos}
            />
          </div>
          <p className="ac-nota">Vídeos, PDFs e áudios vão para o Google Drive (pasta "MM IBNM - Academia") e aparecem aqui para todos.</p>
          {!!progresso.length && (
            <div className="ac-imp-progresso">
              {progresso.map((linha, i) => (
                <div className="ac-imp-linha" key={i}>{linha}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {itens.length ? (
        <ul className="ac-lista">
          {itens.map((material) => (
            <ItemDeMaterial
              key={material.id}
              material={material}
              ehAdmin={ehAdmin}
              aoEditar={() => aoEditar(material)}
              aoRemover={() => aoRemover(material)}
              aoMover={(direcao) => mover(material, direcao)}
            />
          ))}
        </ul>
      ) : (
        <p className="ui-vazio">
          {secao.icone} Nenhum material publicado ainda.
          <br />
          {ehAdmin ? 'Use o botão acima para adicionar o primeiro.' : 'Em breve o ADM publicará conteúdos aqui.'}
        </p>
      )}
    </div>
  );
}
