let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Short square-wave beep. Call only after the visitor turns sound on. */
export function beep(freq: number, durationMs = 70, volume = 0.04) {
  const audio = context();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'square';
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(audio.destination);
  const now = audio.currentTime;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function keyTone(key: string) {
  const tones: Record<string, number> = {
    '1': 697, '2': 770, '3': 852,
    '4': 697, '5': 770, '6': 852,
    '7': 697, '8': 770, '9': 852,
    '*': 941, '0': 941, '#': 941,
    up: 620, down: 540, left: 500, right: 580, ok: 880, back: 420,
  };
  beep(tones[key] ?? 700, 55, 0.035);
}
