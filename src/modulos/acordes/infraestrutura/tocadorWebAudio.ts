/**
 * TOCADOR DE ACORDES com Web Audio (som gerado no próprio aparelho).
 * Portado 1:1 do áudio que vivia no extras.js:
 *  - amostras gravadas (FluidR3 GM, baixadas só na 1ª vez e guardadas);
 *  - se não houver amostra/internet: reserva sintetizada
 *    (violão = corda dedilhada Karplus-Strong; piano = tom aditivo).
 */
import { mostrarAviso } from '@/compartilhado/apresentacao/avisos';
import type { Instrumento, TocadorDeAcordes } from '../aplicacao/portas';
import type { NotaParaTocar } from '../dominio/tipos';

const SF = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
const SF_INST: Record<'v' | 'p', string> = { v: 'acoustic_guitar_steel', p: 'acoustic_grand_piano' };
const BEM_SF = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const codigo = (inst: Instrumento): 'v' | 'p' => (inst === 'violao' ? 'v' : 'p');
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const nomeSF = (midi: number) => BEM_SF[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);

let contexto: AudioContext | null = null;
function audio(): AudioContext | null {
  if (!contexto) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    contexto = new Ctx();
  }
  if (contexto.state === 'suspended') contexto.resume();
  return contexto;
}

/* ---- reserva sintetizada ---- */
/** Violão: corda dedilhada (Karplus-Strong). */
function corda(ctx: AudioContext, freq: number, quando: number, vol: number) {
  const sr = ctx.sampleRate, dur = 2.4, n = Math.floor(sr * dur), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const P = Math.max(2, Math.round(sr / freq));
  const r = new Float32Array(P);
  for (let i = 0; i < P; i++) r[i] = Math.random() * 2 - 1;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const a = r[k], b = r[(k + 1) % P], v = 0.4985 * (a + b);
    r[k] = v; d[i] = a; k = (k + 1) % P;
  }
  const src = ctx.createBufferSource(); src.buffer = buf;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, quando); g.gain.exponentialRampToValueAtTime(0.0008, quando + dur);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
  src.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start(quando); src.stop(quando + dur);
}

/** Piano: tom com harmônicos e decaimento. */
let onda: PeriodicWave | null = null;
function tecla(ctx: AudioContext, freq: number, quando: number, vol: number) {
  if (!onda) {
    const re = new Float32Array([0, 1, 0.55, 0.32, 0.18, 0.1, 0.06, 0.03]);
    onda = ctx.createPeriodicWave(re, new Float32Array(re.length));
  }
  const o = ctx.createOscillator(); o.setPeriodicWave(onda); o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, quando);
  g.gain.exponentialRampToValueAtTime(vol, quando + 0.008);
  g.gain.exponentialRampToValueAtTime(vol * 0.35, quando + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0006, quando + 2.6);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(9000, freq * 8), quando);
  lp.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 2), quando + 1.5);
  o.connect(lp); lp.connect(g); g.connect(ctx.destination); o.start(quando); o.stop(quando + 2.7);
}

/* ---- amostras gravadas ---- */
const amostras = new Map<string, Promise<AudioBuffer | null>>();
function amostra(tipo: 'v' | 'p', midi: number): Promise<AudioBuffer | null> {
  const chave = tipo + midi;
  const existe = amostras.get(chave);
  if (existe) return existe;
  const ctx = audio();
  if (!ctx) return Promise.resolve(null);
  const promessa = fetch(`${SF}${SF_INST[tipo]}-mp3/${nomeSF(midi)}.mp3`, { cache: 'force-cache' })
    .then((r) => {
      if (!r.ok) throw new Error('http');
      return r.arrayBuffer();
    })
    .then((b) => new Promise<AudioBuffer>((ok, no) => ctx.decodeAudioData(b, ok, no)))
    .catch(() => {
      amostras.delete(chave);
      return null;
    });
  amostras.set(chave, promessa);
  return promessa;
}

function tocaAmostra(ctx: AudioContext, buf: AudioBuffer, quando: number, vol: number, dur: number) {
  const src = ctx.createBufferSource(); src.buffer = buf;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, quando);
  g.gain.setValueAtTime(vol, quando + dur - 0.4);
  g.gain.exponentialRampToValueAtTime(0.001, quando + dur);
  src.connect(g); g.connect(ctx.destination); src.start(quando); src.stop(quando + dur + 0.05);
}

export const tocadorWebAudio: TocadorDeAcordes = {
  async tocar(instrumento, notas) {
    const tipo = codigo(instrumento);
    const ctx = audio();
    if (!ctx) {
      mostrarAviso('Este aparelho não consegue tocar som.');
      return;
    }
    const bufs = await Promise.race([
      Promise.all(notas.map((n) => amostra(tipo, n.midi))),
      new Promise<null>((ok) => setTimeout(() => ok(null), 1800)),
    ]);
    const t0 = ctx.currentTime + 0.04;
    notas.forEach((n, i) => {
      const b = bufs && bufs[i];
      if (b) tocaAmostra(ctx, b, t0 + n.atraso, n.volume * (tipo === 'v' ? 1.6 : 1.5), tipo === 'v' ? 3.2 : 3.0);
      else (tipo === 'v' ? corda : tecla)(ctx, hz(n.midi), t0 + n.atraso, n.volume);
    });
  },

  preCarregar(instrumento, midis) {
    const tipo = codigo(instrumento);
    midis.forEach((m) => amostra(tipo, m));
  },
};

export type { NotaParaTocar };
