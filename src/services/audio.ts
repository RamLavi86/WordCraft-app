// Procedural Web Audio API SFX + SpeechSynthesis + Lenient SpeechRecognition

class SoundAndSpeechService {
  private ctx: AudioContext | null = null;
  public sfxEnabled = true;
  public speechEnabled = true;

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
    gainVal = 0.14,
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
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPlaceBlock() {
    this.playTone(220, 0.09, 'triangle', 0.16, 0);
    this.playTone(330, 0.08, 'sine', 0.1, 0.03);
  }

  playWordLight() {
    this.playTone(523.25, 0.16, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.14, 0.07);
    this.playTone(783.99, 0.24, 'sine', 0.16, 0.14);
  }

  playGentleHint() {
    // Soft warm nudge — never a harsh buzzer (§5.7)
    this.playTone(392, 0.15, 'sine', 0.09, 0);
    this.playTone(349.23, 0.2, 'sine', 0.08, 0.11);
  }

  playCardFlip() {
    this.playTone(440, 0.08, 'sine', 0.1, 0);
    this.playTone(660, 0.12, 'triangle', 0.11, 0.05);
  }

  playMumblerGiggle() {
    this.playTone(420, 0.07, 'sine', 0.09, 0);
    this.playTone(510, 0.07, 'sine', 0.09, 0.08);
    this.playTone(460, 0.08, 'sine', 0.09, 0.16);
  }

  playMumblerPop() {
    this.playTone(587.33, 0.1, 'triangle', 0.15, 0);
    this.playTone(880, 0.2, 'sine', 0.16, 0.06);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.15, idx * 0.09);
    });
  }

  speakEnglish(text: string, slow = false) {
    if (typeof window === 'undefined' || !this.speechEnabled || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = slow ? 0.62 : 0.94;
      utter.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const enVoice =
        voices.find((v) => v.lang === 'en-US') ||
        voices.find((v) => v.lang.startsWith('en'));
      if (enVoice) utter.voice = enVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Speech synthesis unavailable in headless mode
    }
  }

  speakHebrew(text: string) {
    if (typeof window === 'undefined' || !this.speechEnabled || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'he-IL';
      utter.rate = 0.96;
      const voices = window.speechSynthesis.getVoices();
      const heVoice = voices.find((v) => v.lang.startsWith('he'));
      if (heVoice) utter.voice = heVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Fallback silently to visual speech bubble
    }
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
