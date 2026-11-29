// Web Audio ile dosyasız ses efektleri: arayüz sesleri ve klavye sesi.
const SoundFX = (() => {
  const read = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} };

  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let lastKeyAt = 0;
  let muted = read('pyquest_muted', '0') === '1';
  let volume = Math.min(1, Math.max(0, Number(read('pyquest_sfx_volume_v1', '0.7')) || 0));
  let typing = read('pyquest_typing_sound_v1', '1') !== '0';
  let keyboard = read('pyquest_keyboard_v1', 'mechanical');

  // Klavye profilleri: filtre frekansı, sönme süresi ve alt "tok" ses.
  const KEYBOARDS = {
    mechanical: { freq: 3200, q: 1.1, decay: 0.035, gain: 0.32, thock: 165, thockGain: 0.1 },
    soft: { freq: 1700, q: 0.7, decay: 0.05, gain: 0.22, thock: 120, thockGain: 0.07 },
    typewriter: { freq: 4200, q: 2.2, decay: 0.028, gain: 0.36, thock: 240, thockGain: 0.13 },
  };
  const KEY_SHAPE = { char: 1, space: 0.55, enter: 0.45, back: 0.8 };

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', delay = 0, gainVal = 0.12) {
    if (muted || !volume) return;
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(c) {
    if (!noiseBuffer) {
      noiseBuffer = c.createBuffer(1, Math.round(c.sampleRate * 0.08), c.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
    return noiseBuffer;
  }

  function key(kind) {
    if (muted || !typing || !volume || !KEY_SHAPE[kind]) return;
    const c = getCtx();
    if (!c) return;
    const nowMs = performance.now();
    if (nowMs - lastKeyAt < 28) return; // basılı tutulan tuşta ses yığılmasın
    lastKeyAt = nowMs;
    const p = KEYBOARDS[keyboard] || KEYBOARDS.mechanical;
    const shape = KEY_SHAPE[kind];
    const now = c.currentTime;
    const jitter = 0.88 + Math.random() * 0.24;

    const src = c.createBufferSource();
    src.buffer = noise(c);
    src.playbackRate.value = jitter;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = p.freq * shape * jitter;
    filter.Q.value = p.q;
    const gain = c.createGain();
    const decay = p.decay * (kind === 'char' ? 1 : 1.6);
    gain.gain.setValueAtTime(p.gain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + decay);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
    src.stop(now + decay + 0.01);

    const thock = c.createOscillator();
    const thockGain = c.createGain();
    thock.frequency.value = p.thock * (kind === 'space' || kind === 'enter' ? 0.75 : 1) * jitter;
    thockGain.gain.setValueAtTime(p.thockGain * (kind === 'char' ? 1 : 1.5), now);
    thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    thock.connect(thockGain);
    thockGain.connect(master);
    thock.start(now);
    thock.stop(now + 0.06);
  }

  // Klavye olayından ses türü; kısayollar ve ok tuşları sessizdir.
  function keyFromEvent(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter') key('enter');
    else if (event.key === ' ') key('space');
    else if (event.key === 'Backspace' || event.key === 'Delete') key('back');
    else if (event.key.length === 1 || event.key === 'Tab') key('char');
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      write('pyquest_muted', muted ? '1' : '0');
      return muted;
    },
    getVolume: () => volume,
    setVolume: (value) => {
      volume = Math.min(1, Math.max(0, Number(value) || 0));
      write('pyquest_sfx_volume_v1', String(volume));
      if (master) master.gain.value = volume;
    },
    isTyping: () => typing,
    setTyping: (on) => {
      typing = Boolean(on);
      write('pyquest_typing_sound_v1', typing ? '1' : '0');
    },
    keyboards: Object.keys(KEYBOARDS),
    getKeyboard: () => keyboard,
    setKeyboard: (name) => {
      if (!KEYBOARDS[name]) return;
      keyboard = name;
      write('pyquest_keyboard_v1', name);
      key('char');
    },
    key,
    keyFromEvent,
    click: () => playTone(540, 0.06, 'triangle', 0, 0.08),
    snap: () => {
      playTone(620, 0.06, 'sine', 0, 0.09);
      playTone(880, 0.08, 'sine', 0.04, 0.08);
    },
    coin: () => {
      playTone(987.77, 0.09, 'sine', 0, 0.1);
      playTone(1318.51, 0.18, 'sine', 0.07, 0.11);
    },
    success: () => {
      playTone(523.25, 0.12, 'triangle', 0, 0.12);
      playTone(659.25, 0.12, 'triangle', 0.09, 0.12);
      playTone(783.99, 0.14, 'triangle', 0.18, 0.12);
      playTone(1046.5, 0.32, 'triangle', 0.27, 0.14);
    },
    // Art arda doğru cevaplarda perde yükselir (en fazla 5 basamak).
    combo: (count) => {
      const base = 523.25 * 2 ** (Math.min(count, 5) / 12 * 2);
      playTone(base, 0.09, 'triangle', 0, 0.1);
      playTone(base * 1.5, 0.16, 'triangle', 0.07, 0.11);
    },
    error: () => {
      playTone(220, 0.14, 'sawtooth', 0, 0.06);
      playTone(175, 0.22, 'sawtooth', 0.1, 0.06);
    },
    whoosh: () => playTone(320, 0.18, 'sine', 0, 0.05),
    levelUp: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(f, 0.2, 'triangle', i * 0.08, 0.13);
      });
    },
    badge: () => {
      [659.25, 880, 1174.66].forEach((f, i) => {
        playTone(f, 0.18, 'sine', i * 0.07, 0.12);
      });
    },
    fanfare: () => {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.24, 'triangle', i * 0.1, 0.12));
      playTone(1318.5, 0.5, 'sine', 0.55, 0.1);
    },
  };
})();
