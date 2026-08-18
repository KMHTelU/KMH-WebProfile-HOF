// Soundscape minimal berbasis WebAudio — tanpa berkas audio eksternal.
// Ambient = noise coklat terfilter sangat pelan (room tone), interaksi = blip
// lembut. Semua dimulai hanya setelah gestur pengguna (kebijakan autoplay).

let ctx: AudioContext | null = null;
let ambientGain: GainNode | null = null;
let started = false;
let enabled = true;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function startAmbient() {
  if (started || !enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  started = true;

  // Noise coklat 4 detik yang di-loop → suara ruangan besar yang tenang.
  const length = ac.sampleRate * 4;
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }

  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 320;

  ambientGain = ac.createGain();
  ambientGain.gain.value = 0;

  source.connect(filter).connect(ambientGain).connect(ac.destination);
  source.start();

  // Fade in perlahan
  ambientGain.gain.linearRampToValueAtTime(0.035, ac.currentTime + 4);
}

export function setAudioEnabled(on: boolean) {
  enabled = on;
  if (!ambientGain || !ctx) {
    if (on) startAmbient();
    return;
  }
  ambientGain.gain.linearRampToValueAtTime(on ? 0.035 : 0, ctx.currentTime + 0.6);
}

/** Blip lembut untuk interaksi/transisi. */
export function playInteract(kind: "open" | "close" | "hover" = "open") {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const now = ac.currentTime;

  const freq = kind === "open" ? 440 : kind === "close" ? 330 : 520;
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.12);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

  osc.connect(gain).connect(ac.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}
