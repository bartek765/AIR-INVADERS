/**
 * AudioLoader – ładuje i zarządza zasobami dźwiękowymi gry.
 * Na wzór ImageLoader, ale dla Web Audio API.
 * Obsługuje preloading dźwięków i muzyki.
 */
export class AudioLoader {
  #ctx = null;
  #buffers = new Map();
  #pendingCount = 0;
  #onAllLoaded = null;
  #musicNode = null;
  #musicGainNode = null;
  #sfxGainNode = null;
  #enabled = true;

  constructor() {
    try {
      this.#ctx = new (window.AudioContext || window.webkitAudioContext)();
      // Węzły głośności
      this.#musicGainNode = this.#ctx.createGain();
      this.#musicGainNode.gain.value = 0.4;
      this.#musicGainNode.connect(this.#ctx.destination);

      this.#sfxGainNode = this.#ctx.createGain();
      this.#sfxGainNode.gain.value = 0.7;
      this.#sfxGainNode.connect(this.#ctx.destination);
    } catch (e) {
      console.warn('[AudioLoader] Web Audio API niedostępne:', e);
    }
  }

  /**
   * Rejestruje proceduralny generator dźwięku.
   * @param {string} name - unikalny klucz
   * @param {Function} generator - funkcja (ctx) => AudioBuffer
   */
  async register(name, generator) {
    if (!this.#ctx) return;
    this.#pendingCount++;
    try {
      const buffer = await generator(this.#ctx);
      this.#buffers.set(name, buffer);
    } catch (e) {
      console.error(`[AudioLoader] Błąd generowania dźwięku '${name}':`, e);
    } finally {
      this.#pendingCount--;
      if (this.#pendingCount === 0 && this.#onAllLoaded) {
        this.#onAllLoaded(this.#buffers);
      }
    }
  }

  /**
   * Ustawia callback wywoływany gdy wszystkie dźwięki są załadowane.
   * @param {Function} callback
   */
  onAllLoaded(callback) {
    this.#onAllLoaded = callback;
    if (this.#pendingCount === 0) {
      callback(this.#buffers);
    }
  }

  /**
   * Odtwarza dźwięk SFX.
   * @param {string} name
   */
  play(name) {
    if (!this.#ctx || !this.#enabled) return;
    const buffer = this.#buffers.get(name);
    if (!buffer) return;
    this.#ctx.resume();
    const source = this.#ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.#sfxGainNode);
    source.start(0);
  }

  /**
   * Odtwarza muzykę w pętli.
   * @param {string} name
   */
  playMusic(name) {
    if (!this.#ctx || !this.#enabled) return;
    this.stopMusic();
    const buffer = this.#buffers.get(name);
    if (!buffer) return;
    this.#ctx.resume();
    this.#musicNode = this.#ctx.createBufferSource();
    this.#musicNode.buffer = buffer;
    this.#musicNode.loop = true;
    this.#musicNode.connect(this.#musicGainNode);
    this.#musicNode.start(0);
  }

  /**
   * Zatrzymuje muzykę.
   */
  stopMusic() {
    if (this.#musicNode) {
      try { this.#musicNode.stop(); } catch (_) {}
      this.#musicNode = null;
    }
  }

  /**
   * Wznawia AudioContext (wymagane po geście użytkownika).
   */
  resume() {
    this.#ctx?.resume();
  }

  /**
   * Włącza/wyłącza dźwięk.
   */
  set enabled(value) {
    this.#enabled = value;
    if (!value) this.stopMusic();
  }

  get enabled() {
    return this.#enabled;
  }

  get isLoaded() {
    return this.#pendingCount === 0;
  }
}

// ─── Generatory proceduralnych dźwięków ───────────────────────────────────────

/**
 * Generuje dźwięk strzału gracza (laser).
 */
export async function generateShootSound(ctx) {
  const duration = 0.15;
  const sr = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sr * duration, sr);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    const freq = 1200 - t * 4000;
    data[i] = Math.sin(2 * Math.PI * freq * t) * (1 - t / duration) * 0.5;
  }
  return buffer;
}

/**
 * Generuje dźwięk wybuchu wroga.
 */
export async function generateEnemyExplosionSound(ctx) {
  const duration = 0.4;
  const sr = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sr * duration, sr);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    const noise = (Math.random() * 2 - 1);
    const env = Math.exp(-t * 8);
    data[i] = noise * env * 0.8;
  }
  return buffer;
}

/**
 * Generuje dźwięk wybuchu gracza.
 */
export async function generatePlayerExplosionSound(ctx) {
  const duration = 0.8;
  const sr = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sr * duration, sr);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    const noise = (Math.random() * 2 - 1);
    const tone = Math.sin(2 * Math.PI * 80 * t);
    const env = Math.exp(-t * 3);
    data[i] = (noise * 0.6 + tone * 0.4) * env;
  }
  return buffer;
}

/**
 * Generuje dźwięk trafienia w osłonę.
 */
export async function generateShieldHitSound(ctx) {
  const duration = 0.12;
  const sr = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, sr * duration, sr);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    const freq = 300 + Math.sin(t * 50) * 100;
    data[i] = Math.sin(2 * Math.PI * freq * t) * (1 - t / duration) * 0.5;
  }
  return buffer;
}

/**
 * Generuje muzykę chiptune (pętla 4 takty).
 */
export async function generateChiptuneMusic(ctx) {
  const bpm = 140;
  const beatDur = 60 / bpm;
  const beats = 32;
  const duration = beats * beatDur;
  const sr = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, sr * duration, sr);
  const L = buffer.getChannelData(0);
  const R = buffer.getChannelData(1);

  // Melodia (nuty MIDI -> Hz)
  const noteHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const melody = [
    60, 62, 64, 65, 67, 65, 64, 62,
    60, 60, 67, 67, 69, 69, 67, 0,
    65, 65, 64, 64, 62, 62, 60, 0,
    64, 62, 60, 62, 64, 64, 64, 0,
  ];

  // Bas (kwarta poniżej melodii)
  const bass = melody.map(n => n > 0 ? n - 12 : 0);

  const square = (t, freq) => {
    if (freq === 0) return 0;
    return Math.sign(Math.sin(2 * Math.PI * freq * t));
  };

  const triangle = (t, freq) => {
    if (freq === 0) return 0;
    const p = (t * freq) % 1;
    return p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
  };

  for (let i = 0; i < L.length; i++) {
    const t = i / sr;
    const beat = Math.floor(t / beatDur) % beats;
    const beatT = (t % beatDur) / beatDur;

    const mFreq = melody[beat] > 0 ? noteHz(melody[beat]) : 0;
    const bFreq = bass[beat] > 0 ? noteHz(bass[beat]) : 0;

    const env = beatT < 0.05 ? beatT / 0.05 : Math.exp(-(beatT - 0.05) * 4);

    // Hi-hat
    const hihat = beat % 2 === 0 ? (Math.random() * 2 - 1) * 0.1 * Math.exp(-beatT * 30) : 0;
    // Kick
    const kick = beat % 4 === 0 ? Math.sin(2 * Math.PI * 60 * t) * Math.exp(-beatT * 20) * 0.3 : 0;

    L[i] = square(t, mFreq) * env * 0.2 + kick + hihat;
    R[i] = triangle(t, bFreq) * env * 0.15 + kick * 0.8 + hihat;
  }
  return buffer;
}
