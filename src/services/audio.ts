import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export type Voice = 'tiko' | 'granny' | 'narrator' | 'word';

const VOICES: Record<Voice, { pitch: number; rate: number }> = {
  tiko: { pitch: 1.35, rate: 0.92 },
  granny: { pitch: 0.92, rate: 0.85 },
  narrator: { pitch: 1.0, rate: 0.9 },
  word: { pitch: 1.0, rate: 0.78 },
};

interface Line {
  text: string;
  lang: 'en' | 'he';
  voice: Voice;
  slow?: boolean;
}

/**
 * Speech output. On Android uses the device's offline TTS engine through Capacitor;
 * in a browser uses the Web Speech API. Lines are queued so speech never overlaps.
 */
class Speech {
  private queue: Line[] = [];
  private busy = false;
  private native = Capacitor.isNativePlatform();
  hebrewAvailable = true;
  enabled = true;
  onSpeaking?: (speaking: boolean) => void;

  async init() {
    try {
      if (this.native) {
        const { languages } = await TextToSpeech.getSupportedLanguages();
        this.hebrewAvailable = languages.some((l) => /^(he|iw)/i.test(l));
      } else if ('speechSynthesis' in window) {
        const check = () => (this.hebrewAvailable = speechSynthesis.getVoices().some((v) => /^he/i.test(v.lang)) || speechSynthesis.getVoices().length === 0);
        check();
        speechSynthesis.onvoiceschanged = check;
      }
    } catch {
      this.hebrewAvailable = false;
    }
  }

  /** Stop anything queued or playing (e.g. when a new activity starts). */
  async stop() {
    this.queue = [];
    try {
      if (this.native) await TextToSpeech.stop();
      else if ('speechSynthesis' in window) speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    this.busy = false;
    this.onSpeaking?.(false);
  }

  say(text: string, voice: Voice = 'narrator', opts: { slow?: boolean; interrupt?: boolean } = {}) {
    return this.enqueue({ text, lang: 'en', voice, slow: opts.slow }, opts.interrupt);
  }

  sayHe(text: string, voice: Voice = 'tiko', opts: { interrupt?: boolean } = {}) {
    if (!this.hebrewAvailable) return Promise.resolve();
    return this.enqueue({ text, lang: 'he', voice }, opts.interrupt);
  }

  private enqueue(line: Line, interrupt?: boolean): Promise<void> {
    if (!this.enabled || !line.text.trim()) return Promise.resolve();
    if (interrupt) void this.stop();
    return new Promise((resolve) => {
      this.queue.push({ ...line, text: line.text });
      (this.queue[this.queue.length - 1] as Line & { done?: () => void }).done = resolve;
      void this.pump();
    });
  }

  private async pump() {
    if (this.busy) return;
    const line = this.queue.shift() as (Line & { done?: () => void }) | undefined;
    if (!line) {
      this.onSpeaking?.(false);
      return;
    }
    this.busy = true;
    this.onSpeaking?.(true);
    const v = VOICES[line.voice];
    const rate = line.slow ? v.rate * 0.7 : v.rate;
    const lang = line.lang === 'he' ? 'he-IL' : 'en-US';
    try {
      if (this.native) {
        await TextToSpeech.speak({ text: line.text, lang, rate, pitch: v.pitch, volume: 1, category: 'playback' });
      } else if ('speechSynthesis' in window) {
        await new Promise<void>((res) => {
          const u = new SpeechSynthesisUtterance(line.text);
          u.lang = lang;
          u.rate = rate;
          u.pitch = v.pitch;
          const voice = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
          if (voice) u.voice = voice;
          u.onend = () => res();
          u.onerror = () => res();
          speechSynthesis.speak(u);
          setTimeout(res, 2500 + line.text.length * 120); // safety net: some browsers never fire onend
        });
      }
    } catch {
      if (line.lang === 'he') this.hebrewAvailable = false;
    }
    this.busy = false;
    line.done?.();
    void this.pump();
  }
}

export const speech = new Speech();

/** Small synthesized sound effects (no audio files needed, fully original). */
class Sfx {
  private ctx: AudioContext | null = null;
  enabled = true;
  private ac() {
    if (!this.ctx) this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  private tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18, slideTo?: number) {
    if (!this.enabled) return;
    const ctx = this.ac();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime + start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + start + dur);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + start);
    o.stop(ctx.currentTime + start + dur + 0.05);
  }
  tap() { this.tone(660, 0, 0.08, 'triangle', 0.12); }
  place() { this.tone(180, 0, 0.12, 'square', 0.08, 90); this.tone(320, 0.02, 0.08, 'triangle', 0.08); }
  mine() { this.tone(240, 0, 0.1, 'square', 0.07, 120); this.tone(520, 0.06, 0.1, 'triangle', 0.08); }
  correct() { [523, 659, 784].forEach((f, i) => this.tone(f, i * 0.09, 0.18, 'triangle', 0.16)); }
  soft() { this.tone(330, 0, 0.18, 'sine', 0.1, 280); }
  pop() { this.tone(880, 0, 0.08, 'sine', 0.14, 1320); }
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, i * 0.12, i === 5 ? 0.5 : 0.16, 'triangle', 0.18)); }
  splash() { this.tone(500, 0, 0.3, 'sine', 0.12, 120); }
  card() { this.tone(988, 0, 0.1, 'triangle', 0.12); this.tone(1319, 0.08, 0.2, 'triangle', 0.12); }
}

export const sfx = new Sfx();
