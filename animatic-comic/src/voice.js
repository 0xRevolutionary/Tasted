let ctx = null;
let enabled = false;

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) ctx = new AudioCtor();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
}

export function setVoiceEnabled(value) {
  enabled = value;
  if (enabled) ensureContext();
}

export function isVoiceEnabled() {
  return enabled;
}

/**
 * Placeholder Animalese-style blip. Replace this with the game samples later;
 * the typewriter calls this once per visible character.
 */
export function playAnimalese(char) {
  if (!enabled) return;
  ensureContext();
  if (!ctx || !/[a-z0-9]/i.test(char)) return;

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const base = 300 + (char.toLowerCase().charCodeAt(0) % 14) * 34;

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(base, ctx.currentTime);
  gain.gain.setValueAtTime(0.018, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.055);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.06);
}
