// Sound, synthesized live with WebAudio: no audio files, no network. Every effect is a
// short oscillator or filtered-noise gesture; the wind is a quiet looping noise bed.
// Nothing here runs until the first user gesture creates the AudioContext, and the
// screenshot scenes never touch it at all.
export function createAudio() {
  let context = null;
  let master = null;
  let wind = null;
  let muted = false;

  function ensure() {
    if (context !== null) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      context = new AC();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(context.destination);
    } catch {
      return false;
    }
    return true;
  }

  /** A single tone: frequency, seconds, wave shape, peak gain, optional slide to. */
  function tone(freq, dur, type, gain, slideTo) {
    if (!ensure() || muted) return;
    try {
      const now = context.currentTime;
      const osc = context.createOscillator();
      const amp = context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(amp);
      amp.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    } catch {
      // Audio is decoration: a failure here must never break the game.
    }
  }

  /** A burst of filtered noise, for clicks, pours and the wind bed. */
  function noise(dur, filterFreq, gain, type) {
    if (!ensure() || muted) return;
    try {
      const now = context.currentTime;
      const length = Math.max(1, Math.floor(context.sampleRate * dur));
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      const src = context.createBufferSource();
      src.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = type || 'bandpass';
      filter.frequency.value = filterFreq;
      const amp = context.createGain();
      amp.gain.setValueAtTime(gain, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(amp);
      amp.connect(master);
      src.start(now);
      src.stop(now + dur);
    } catch {
      // Audio is decoration.
    }
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    /** Start the quiet sea-wind bed (called once, on the first gesture). */
    startWind() {
      if (!ensure() || wind !== null) return;
      try {
        const length = context.sampleRate * 3;
        const buffer = context.createBuffer(1, length, context.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < length; i += 1) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02; // brown-ish, soft
          data[i] = last * 3;
        }
        const src = context.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const filter = context.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        const amp = context.createGain();
        amp.gain.value = 0.05;
        src.connect(filter);
        filter.connect(amp);
        amp.connect(master);
        src.start();
        wind = src;
      } catch {
        // Audio is decoration.
      }
    },
    click() {
      tone(660, 0.07, 'triangle', 0.12);
    },
    pickup() {
      tone(523, 0.1, 'sine', 0.18);
      setTimeout(() => tone(784, 0.14, 'sine', 0.18), 90);
    },
    select() {
      tone(440, 0.06, 'triangle', 0.1);
    },
    denied() {
      tone(196, 0.16, 'sawtooth', 0.08, 147);
    },
    windUp() {
      // Ratchet: a run of short clicks climbing in pitch.
      for (let i = 0; i < 9; i += 1) {
        setTimeout(() => {
          noise(0.04, 1800 + i * 160, 0.12, 'bandpass');
          tone(220 + i * 40, 0.05, 'square', 0.05);
        }, i * 70);
      }
      setTimeout(() => tone(392, 0.3, 'sine', 0.14), 700);
    },
    pour() {
      noise(0.7, 500, 0.14, 'lowpass');
      tone(300, 0.6, 'sine', 0.05, 180);
    },
    ignite() {
      noise(0.35, 900, 0.2, 'highpass');
      tone(110, 0.5, 'sawtooth', 0.1, 220);
      setTimeout(() => tone(523, 0.4, 'sine', 0.14), 120);
    },
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => setTimeout(() => tone(freq, 0.5, 'sine', 0.16), i * 160));
      setTimeout(() => tone(1319, 0.9, 'sine', 0.12), 700);
    },
  };
}
