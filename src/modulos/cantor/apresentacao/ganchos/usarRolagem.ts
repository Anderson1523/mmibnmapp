/**
 * ROLAGEM AUTOMÁTICA (padrão Cifra Club)
 * Rola a tela sozinha enquanto se toca; mantém a tela acesa (wakeLock).
 * A velocidade fica guardada nas preferências.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { limitarVelocidade } from '../../dominio/preferencias';

const PIXELS_POR_SEGUNDO = 30; // na velocidade 1×

export function usarRolagem(velocidade: number, mudarVelocidade: (v: number) => void) {
  const [rodando, setRodando] = useState(false);
  const raf = useRef<number | undefined>(undefined);
  const ultimo = useRef(0);
  const acumulado = useRef(0);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const velocidadeRef = useRef(velocidade);
  velocidadeRef.current = velocidade;

  const pedirTelaLigada = useCallback(async () => {
    try {
      if ('wakeLock' in navigator && !wakeLock.current) {
        wakeLock.current = await navigator.wakeLock.request('screen');
        wakeLock.current.addEventListener('release', () => (wakeLock.current = null));
      }
    } catch {
      /* sem suporte: segue sem */
    }
  }, []);

  const liberarTela = useCallback(() => {
    try {
      wakeLock.current?.release();
    } catch {
      /* ignora */
    }
    wakeLock.current = null;
  }, []);

  const pausar = useCallback(() => {
    setRodando(false);
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    liberarTela();
  }, [liberarTela]);

  const passo = useCallback(
    (agora: number) => {
      const dt = Math.min((agora - ultimo.current) / 1000, 0.1);
      ultimo.current = agora;
      acumulado.current += PIXELS_POR_SEGUNDO * velocidadeRef.current * dt;
      const px = Math.floor(acumulado.current);
      if (px >= 1) {
        acumulado.current -= px;
        window.scrollBy(0, px);
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        pausar();
        return;
      }
      raf.current = requestAnimationFrame(passo);
    },
    [pausar],
  );

  const iniciar = useCallback(() => {
    setRodando(true);
    ultimo.current = performance.now();
    acumulado.current = 0;
    pedirTelaLigada();
    raf.current = requestAnimationFrame(passo);
  }, [passo, pedirTelaLigada]);

  const alternar = useCallback(() => {
    setRodando((estava) => {
      if (estava) {
        pausar();
        return false;
      }
      iniciar();
      return true;
    });
  }, [iniciar, pausar]);

  const ajustarVelocidade = useCallback(
    (delta: number) => mudarVelocidade(limitarVelocidade(velocidadeRef.current + delta)),
    [mudarVelocidade],
  );

  // Religa a tela acesa ao voltar para o app, se ainda estiver rolando.
  useEffect(() => {
    function aoVoltar() {
      if (document.visibilityState === 'visible' && rodando) pedirTelaLigada();
    }
    document.addEventListener('visibilitychange', aoVoltar);
    return () => document.removeEventListener('visibilitychange', aoVoltar);
  }, [rodando, pedirTelaLigada]);

  // Para tudo ao sair do hino.
  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      liberarTela();
    },
    [liberarTela],
  );

  return { rodando, alternar, ajustarVelocidade };
}
