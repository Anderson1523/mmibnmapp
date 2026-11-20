/** ITEM DE MATERIAL — um material da lista, com abrir/tocar e controles do ADM. */
import { useState } from 'react';
import { Botao, BotaoIcone } from '@/compartilhado/apresentacao/componentes/Botao';
import { abrirEmNovaAba } from '@/compartilhado/apresentacao/navegador';
import { idDoDrive, podeTocarNoApp, urlDePreviewDoDrive } from '../../dominio/material';
import type { Material } from '../../dominio/tipos';
import { INFO_DO_TIPO } from '../tipoInfo';

interface PropriedadesDoItem {
  material: Material;
  ehAdmin: boolean;
  aoEditar: () => void;
  aoRemover: () => void;
  aoMover: (direcao: -1 | 1) => void;
}

/** O conteúdo que aparece ao tocar em "Ver" (preview dentro do app). */
function Preview({ material }: { material: Material }) {
  const id = idDoDrive(material.url);
  if (id) {
    const classe = material.tipo === 'audio' ? 'aud' : material.tipo === 'pdf' ? 'pdf' : '';
    return <iframe className={classe} src={urlDePreviewDoDrive(id)} allow="autoplay; fullscreen" allowFullScreen loading="lazy" title={material.titulo} />;
  }
  if (material.tipo === 'audio') return <audio controls autoPlay src={material.url} />;
  if (material.tipo === 'video') return <video controls playsInline src={material.url} />;
  return null;
}

export function ItemDeMaterial({ material, ehAdmin, aoEditar, aoRemover, aoMover }: PropriedadesDoItem) {
  const [mostrandoPreview, setMostrandoPreview] = useState(false);
  const info = INFO_DO_TIPO[material.tipo] ?? INFO_DO_TIPO.link;
  const tocaNoApp = podeTocarNoApp(material);

  const textoDoBotao = material.tipo === 'video' ? '▶ Assistir' : material.tipo === 'audio' ? '🎧 Ouvir' : '📄 Ver PDF';
  const textoDoLink = material.tipo === 'pdf' ? '📄 Abrir / baixar PDF' : material.tipo === 'youtube' ? '▶ Assistir no vídeo' : '🔗 Abrir link';

  return (
    <li className="ac-item">
      <span className="ac-item__ic" style={{ background: info.cor }}>{info.icone}</span>
      <div className="ac-item__corpo">
        <div className="ac-item__t">{material.titulo}</div>
        {material.descricao && <div className="ac-item__d">{material.descricao}</div>}

        {tocaNoApp ? (
          <>
            <div className="ac-item__acoes">
              <Botao variante="secundario" onClick={() => setMostrandoPreview((v) => !v)}>{textoDoBotao}</Botao>
              <Botao variante="secundario" onClick={() => abrirEmNovaAba(material.url)}>Abrir no Drive ↗</Botao>
            </div>
            {mostrandoPreview && <div className="ac-preview"><Preview material={material} /></div>}
          </>
        ) : (
          <div className="ac-item__acoes">
            <Botao variante="secundario" onClick={() => abrirEmNovaAba(material.url)}>{textoDoLink}</Botao>
          </div>
        )}
      </div>

      {ehAdmin && (
        <div className="ac-item__lado">
          <BotaoIcone icone="seta-cima" rotulo="Mover para cima" onClick={() => aoMover(-1)} />
          <BotaoIcone icone="seta-baixo" rotulo="Mover para baixo" onClick={() => aoMover(1)} />
          <BotaoIcone icone="lapis" rotulo="Editar" onClick={aoEditar} />
          <BotaoIcone icone="lixeira" rotulo="Remover" tom="negativo" onClick={aoRemover} />
        </div>
      )}
    </li>
  );
}
