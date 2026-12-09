import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

class SoundAndSpeechService {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private musicTimer: number | null = null;
  private musicNoteIdx = 0;

  public sfxEnabled = true;
  public speechEnabled = true;
  public musicEnabled = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlockAudio();
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('touchstart', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  public unlockAudio() {
    const ctx = this.getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // ignore
      }
    }
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined' || !this.sfxEnabled) return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.22,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  playStep() {
    this.playTone(150, 0.05, 'triangle', 0.07, 0);
  }

  playJump() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playBounce() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.22);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playPlaceBlock() {
    this.playTone(230, 0.09, 'triangle', 0.22, 0);
    this.playTone(345, 0.08, 'sine', 0.14, 0.03);
  }

  playWordLight() {
    this.playTone(523.25, 0.16, 'triangle', 0.2, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.2, 0.07);
    this.playTone(783.99, 0.26, 'sine', 0.22, 0.14);
  }

  playGentleHint() {
    // Soft warm chime — never a harsh buzzer (§5.7)
    this.playTone(392, 0.16, 'sine', 0.14, 0);
    this.playTone(349.23, 0.22, 'sine', 0.12, 0.11);
  }

  playCardFlip() {
    this.playTone(440, 0.09, 'sine', 0.16, 0);
    this.playTone(660, 0.13, 'triangle', 0.18, 0.05);
  }

  playMumblerGiggle() {
    this.playTone(420, 0.08, 'sine', 0.14, 0);
    this.playTone(510, 0.08, 'sine', 0.14, 0.08);
    this.playTone(460, 0.09, 'sine', 0.14, 0.16);
  }

  playMumblerPop() {
    this.playTone(587.33, 0.12, 'triangle', 0.22, 0);
    this.playTone(880, 0.22, 'sine', 0.24, 0.06);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.25, 'triangle', 0.22, idx * 0.09);
    });
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startMusicLoop();
    } else if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startMusicLoop() {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.sfxEnabled) return;
      const freq = pentatonic[this.musicNoteIdx % pentatonic.length];
      this.musicNoteIdx += 1;
      this.playTone(freq, 0.45, 'sine', 0.055, 0);
    }, 680);
  }

  public async playSoundCheck() {
    this.unlockAudio();
    this.playWordLight();
    await this.speakEnglish('Welcome to WordCraft Island!');
  }

  private async speakNativeOrWeb(text: string, lang: 'en-US' | 'he-IL', rate: number) {
    if (typeof window === 'undefined' || !this.speechEnabled) return;
    this.unlockAudio();

    if (Capacitor.isNativePlatform()) {
      try {
        await TextToSpeech.stop().catch(() => {});
        await TextToSpeech.speak({
          text,
          lang,
          rate,
          pitch: 1.05,
          volume: 1.0,
          category: 'ambient',
        });
        return;
      } catch {
        // Fallback to Web Speech API if native plugin errors
      }
    }

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = rate;
        utter.pitch = 1.05;
        const voices = window.speechSynthesis.getVoices();
        const prefix = lang.slice(0, 2);
        const match =
          voices.find((v) => v.lang === lang) ||
          voices.find((v) => v.lang.startsWith(prefix));
        if (match) utter.voice = match;
        window.speechSynthesis.speak(utter);
        return;
      } catch {
        // fallback chime
      }
    }

    // Audible feedback chime if device lacks TTS voice pack
    this.playTone(lang === 'en-US' ? 587 : 494, 0.14, 'triangle', 0.16, 0);
  }

  speakEnglish(text: string, slow = false) {
    void this.speakNativeOrWeb(text, 'en-US', slow ? 0.65 : 0.94);
  }

  speakHebrew(text: string) {
    void this.speakNativeOrWeb(text, 'he-IL', 0.96);
  }

  speakPhoneme(phoneme: string) {
    const phonemeMap: Record<string, string> = {
      sh: 'shhh',
      ch: 'chuh',
      th: 'thhh',
      ee: 'eee',
      oo: 'ooo',
      oa: 'oh',
      ai: 'ay',
      a_e: 'ay',
      o_e: 'oh',
      i_e: 'eye',
      c: 'kuh',
      a: 'ah',
      t: 'tuh',
      b: 'buh',
      d: 'duh',
      s: 'sss',
      m: 'mmm',
      r: 'rrr',
      p: 'puh',
      n: 'nnn',
      f: 'fff',
      g: 'guh',
      l: 'lll',
      h: 'huh',
      k: 'kuh',
      e: 'eh',
      i: 'ih',
      o: 'aw',
      u: 'uh',
    };
    const spoken = phonemeMap[phoneme.toLowerCase()] || phoneme;
    this.speakEnglish(spoken, true);
  }
}

export const soundService = new SoundAndSpeechService();

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function isLenientSpeechMatch(heard: string, expected: string): boolean {
  const cleanHeard = heard.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const cleanExpected = expected.toLowerCase().trim();
  if (!cleanHeard) return false;
  const words = cleanHeard.split(/\s+/);
  for (const w of words) {
    if (w === cleanExpected) return true;
    const maxDist = cleanExpected.length <= 4 ? 1 : 2;
    if (levenshtein(w, cleanExpected) <= maxDist) return true;
  }
  return false;
}

export interface SpeechRecognizerHandle {
  stop: () => void;
}

export function startOnDeviceSpeechCheck(
  expectedWord: string,
  callbacks: {
    onTranscript: (heard: string, matched: boolean) => void;
    onUnsupportedOrError: (reason: string) => void;
  }
): SpeechRecognizerHandle | null {
  if (typeof window === 'undefined') return null;
  const SR =
    (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => unknown })
      .webkitSpeechRecognition;
  if (!SR) {
    callbacks.onUnsupportedOrError('unavailable');
    return null;
  }

  try {
    const rec = new SR() as {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: (ev: { error: string }) => void;
      start: () => void;
      stop: () => void;
    };
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onresult = (ev) => {
      const alts = ev.results?.[0];
      let matched = false;
      let bestTranscript = '';
      if (alts) {
        for (let i = 0; i < alts.length; i++) {
          const t = alts[i].transcript || '';
          if (i === 0) bestTranscript = t;
          if (isLenientSpeechMatch(t, expectedWord)) {
            matched = true;
            bestTranscript = t;
            break;
          }
        }
      }
      callbacks.onTranscript(bestTranscript, matched);
    };
    rec.onerror = (ev) => {
      callbacks.onUnsupportedOrError(ev.error || 'error');
    };
    rec.start();
    return {
      stop: () => {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    callbacks.onUnsupportedOrError('unavailable');
    return null;
  }
}
