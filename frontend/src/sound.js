let ctx;
let muted = localStorage.getItem("muted") === "true";

export const isMuted = () => muted;

export const toggleMute = () => {
  muted = !muted;
  localStorage.setItem("muted", String(muted));
  return muted;
};

export const beep = (frequency = 660, duration = 0.08) => {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // sound is optional, ignore errors
  }
};