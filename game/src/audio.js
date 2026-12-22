// Small WebAudio voices for the room: clicks with weight, a music-box tune,
// lock clunks and the door. No audio files, so the game plays fully offline.

let ctx = null;
let enabled = true;

export function setSound(on) {
  enabled = on;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", seconds = 0.18, gain = 0.12, delay = 0 } = {}) {
  if (!enabled) return;
  const audio = ensure();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noise({ seconds = 0.12, gain = 0.08, delay = 0, lowpass = 900 } = {}) {
  if (!enabled) return;
  const audio = ensure();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = audio.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(audio.destination);
  source.start(start);
}

export const sfx = {
  click() { tone(660, { type: "triangle", seconds: 0.06, gain: 0.05 }); },
  pickup() { tone(880, { seconds: 0.12, gain: 0.08 }); tone(1318, { seconds: 0.16, gain: 0.06, delay: 0.07 }); },
  denied() { tone(196, { type: "square", seconds: 0.14, gain: 0.045 }); tone(185, { type: "square", seconds: 0.18, gain: 0.045, delay: 0.1 }); },
  keyBeep() { tone(1175, { type: "square", seconds: 0.07, gain: 0.035 }); },
  dialTurn() { noise({ seconds: 0.07, gain: 0.1, lowpass: 2400 }); tone(440, { type: "triangle", seconds: 0.08, gain: 0.05 }); },
  clockTick() { noise({ seconds: 0.03, gain: 0.06, lowpass: 3200 }); },
  cuckoo() { tone(784, { seconds: 0.16, gain: 0.1 }); tone(659, { seconds: 0.24, gain: 0.1, delay: 0.18 }); },
  screw() { noise({ seconds: 0.16, gain: 0.07, lowpass: 1600 }); },
  lockOpen() {
    noise({ seconds: 0.1, gain: 0.14, lowpass: 700 });
    tone(523, { seconds: 0.2, gain: 0.09, delay: 0.05 });
    tone(784, { seconds: 0.3, gain: 0.09, delay: 0.16 });
  },
  door() {
    noise({ seconds: 0.7, gain: 0.06, lowpass: 420 });
    [392, 523, 659, 784].forEach((freq, i) => tone(freq, { seconds: 0.5, gain: 0.07, delay: 0.15 + i * 0.14 }));
  },
  note(index) {
    const scale = [523.25, 587.33, 659.25, 783.99];
    tone(scale[index % scale.length] * 2, { seconds: 0.55, gain: 0.07 });
  },
};
