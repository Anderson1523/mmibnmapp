import { useCallback, useEffect, useRef, useState } from 'react';

/** Rolagem automática simples (igual ao hccScroll do app antigo). */
export function usarRolagem(): { rodando: boolean; alternar: () => void } {
  const [rodando, setRodando] = useState(false);
  const timer = useRef<number | null>(null);

  const alternar = useCallback(() => {
    if (timer.current) {
      clearInterval(timer.current);
      timer.current = null;
      setRodando(false);
    } else {
      timer.current = window.setInterval(() => window.scrollBy(0, 1), 60);
      setRodando(true);
    }
  }, []);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  return { rodando, alternar };
}
