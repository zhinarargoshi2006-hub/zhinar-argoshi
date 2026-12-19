/**
 * Audio helpers optimized for iOS, Android, Desktop browsers, and slow/clear pronunciation across all 15 languages.
 */
import { requestTTS } from '../services/api';
import { TargetLanguage } from '../types';
import { getLearningLanguageMeta } from '../data/languages';

let activeAudioElement: HTMLAudioElement | null = null;
let activeBlobUrl: string | null = null;
let sharedAudioContext: AudioContext | null = null;
let currentSourceNode: AudioBufferSourceNode | null = null;

export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!sharedAudioContext) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        sharedAudioContext = new AudioContextClass();
      }
    }
    if (sharedAudioContext && sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {});
    }
  } catch {}
  return sharedAudioContext;
}

if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    getAudioContext();
    ['click', 'touchstart', 'touchend', 'keydown'].forEach((evt) => {
      window.removeEventListener(evt, unlockAudio);
    });
  };
  ['click', 'touchstart', 'touchend', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlockAudio, { passive: true, capture: true });
  });
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const binaryString = atob(cleanBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export function detectAudioMimeType(cleanBase64: string, fallback: string = 'audio/wav'): string {
  if (cleanBase64.startsWith('UklGR')) return 'audio/wav';
  if (
    cleanBase64.startsWith('//OE') ||
    cleanBase64.startsWith('//NA') ||
    cleanBase64.startsWith('//PE') ||
    cleanBase64.startsWith('SUQz')
  ) {
    return 'audio/mpeg';
  }
  if (cleanBase64.startsWith('T2dnUw')) return 'audio/ogg';
  if (cleanBase64.startsWith('GkXfo')) return 'audio/webm';
  return fallback;
}

export function base64ToBlob(base64: string, mimeType?: string): Blob {
  const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const detectedType = mimeType || detectAudioMimeType(cleanBase64);
  const binaryString = atob(cleanBase64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: detectedType });
}

export function stopCurrentAudio() {
  cleanupPlayback();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

function cleanupPlayback() {
  if (currentSourceNode) {
    try {
      currentSourceNode.stop();
      currentSourceNode.disconnect();
    } catch {}
    currentSourceNode = null;
  }
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.src = '';
    } catch {}
    activeAudioElement = null;
  }
  if (activeBlobUrl) {
    try {
      URL.revokeObjectURL(activeBlobUrl);
    } catch {}
    activeBlobUrl = null;
  }
}

export async function playBase64Audio(
  base64Data: string,
  mimeType?: string,
  playbackRate: number = 1.0
): Promise<void> {
  stopCurrentAudio();
  if (!base64Data) return;

  const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const realMime = mimeType || detectAudioMimeType(cleanBase64);
  const rate = Math.max(0.55, Math.min(1.5, playbackRate));

  const ctx = getAudioContext();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const arrayBuffer = base64ToArrayBuffer(cleanBase64);
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));

      return await new Promise<void>((resolve) => {
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = rate;
        source.connect(ctx.destination);
        currentSourceNode = source;
        source.onended = () => {
          if (currentSourceNode === source) currentSourceNode = null;
          resolve();
        };
        source.start(0);
      });
    } catch (webAudioErr) {
      console.warn('Web Audio fallback to HTMLAudioElement:', webAudioErr);
    }
  }

  return new Promise((resolve) => {
    try {
      const blob = base64ToBlob(cleanBase64, realMime);
      const url = URL.createObjectURL(blob);
      activeBlobUrl = url;

      const audio = new Audio();
      audio.src = url;
      audio.playbackRate = rate;
      audio.preload = 'auto';
      activeAudioElement = audio;

      audio.onended = () => {
        cleanupPlayback();
        resolve();
      };
      audio.onerror = () => {
        cleanupPlayback();
        resolve();
      };

      const p = audio.play();
      if (p !== undefined) {
        p.catch(() => {
          cleanupPlayback();
          resolve();
        });
      }
    } catch {
      cleanupPlayback();
      resolve();
    }
  });
}

function kurdishToVoiceAdaptedArabic(text: string): string {
  return text
    .replace(/چ/g, 'تش')
    .replace(/پ/g, 'ب')
    .replace(/گ/g, 'ك')
    .replace(/ژ/g, 'ج')
    .replace(/ڤ/g, 'ف')
    .replace(/ڵ/g, 'ل')
    .replace(/ڕ/g, 'ر')
    .replace(/ۆ/g, 'و')
    .replace(/ێ/g, 'ي')
    .replace(/ە/g, 'ه')
    .replace(/ئـ/g, 'أ')
    .replace(/ئێ/g, 'إي')
    .replace(/ئۆ/g, 'أو')
    .replace(/ئا/g, 'آ')
    .replace(/ئ/g, 'أ');
}

export async function speakBrowserSpeech(
  text: string,
  lang: TargetLanguage = 'en',
  speed: number = 1.0
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      const loadVoices = (): SpeechSynthesisVoice[] => {
        try {
          return window.speechSynthesis.getVoices() || [];
        } catch {
          return [];
        }
      };

      const meta = getLearningLanguageMeta(lang);
      const prefix = meta.speechLocale.split('-')[0];

      const runSpeak = (voiceList: SpeechSynthesisVoice[]) => {
        try {
          let textToUtter = text;
          let langCode = meta.speechLocale;
          let matchedVoice = voiceList.find((v) => v.lang.toLowerCase().startsWith(prefix.toLowerCase()));

          if ((lang === 'ku' || lang === 'badini') && !matchedVoice) {
            matchedVoice = voiceList.find(
              (v) => v.lang.startsWith('ar') || v.lang.startsWith('fa') || v.lang.startsWith('tr')
            );
            langCode = matchedVoice ? matchedVoice.lang : 'ar-SA';
            textToUtter = kurdishToVoiceAdaptedArabic(text);
          }

          const utterance = new SpeechSynthesisUtterance(textToUtter);
          if (matchedVoice) utterance.voice = matchedVoice;
          utterance.rate = Math.max(0.55, Math.min(1.25, speed));
          utterance.pitch = 1.0;
          utterance.lang = langCode;

          (window as any).__lastUtterance = utterance;
          let done = false;
          const finish = () => {
            if (!done) {
              done = true;
              (window as any).__lastUtterance = null;
              resolve();
            }
          };
          utterance.onend = finish;
          utterance.onerror = finish;
          setTimeout(finish, Math.max(2500, (text.length / 8) * 1000) + 1500);
          window.speechSynthesis.speak(utterance);
        } catch {
          resolve();
        }
      };

      const voices = loadVoices();
      if (!voices.length) {
        window.speechSynthesis.onvoiceschanged = () => runSpeak(loadVoices());
        setTimeout(() => runSpeak(loadVoices()), 150);
      } else {
        runSpeak(voices);
      }
    } catch {
      resolve();
    }
  });
}

export async function playWordOrSentence(
  paramsOrText:
    | string
    | {
        text: string;
        lang?: TargetLanguage;
        voiceName?: string;
        speed?: number;
      },
  langParam?: TargetLanguage,
  speedParam?: number,
  voiceNameParam?: string
): Promise<void> {
  let text = '';
  let lang: TargetLanguage = 'en';
  let voiceName = 'Kore';
  let speed = 1.0;

  if (typeof paramsOrText === 'string') {
    text = paramsOrText;
    lang = langParam || 'en';
    speed = speedParam !== undefined ? speedParam : 1.0;
    voiceName = voiceNameParam || 'Kore';
  } else if (paramsOrText && typeof paramsOrText === 'object') {
    text = paramsOrText.text;
    lang = paramsOrText.lang || 'en';
    voiceName = paramsOrText.voiceName || 'Kore';
    speed = paramsOrText.speed !== undefined ? paramsOrText.speed : 1.0;
  }

  if (!text || !text.trim()) return;

  try {
    const audioBase64 = await requestTTS(text.trim(), voiceName, lang, speed);
    if (audioBase64) {
      await playBase64Audio(audioBase64, undefined, speed < 0.85 ? speed : 1.0);
      return;
    }
  } catch (err) {
    console.warn('requestTTS fallback to browser speech:', err);
  }

  await speakBrowserSpeech(text.trim(), lang, speed);
}

export function isIOS(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export function isAndroid(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent);
}

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private timeDataArray: Float32Array | null = null;

  async start(): Promise<void> {
    this.audioChunks = [];
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('BROWSER_UNSUPPORTED_MEDIA_DEVICES');
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (secondErr: any) {
        if (secondErr?.name === 'NotAllowedError' || secondErr?.name === 'PermissionDeniedError') {
          throw new Error('PERMISSION_DENIED');
        }
        throw secondErr;
      }
    }

    this.stream = stream;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
        if (this.audioContext.state === 'suspended') {
          this.audioContext.resume().catch(() => {});
        }
        const source = this.audioContext.createMediaStreamSource(stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.8;
        source.connect(this.analyser);
        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.timeDataArray = new Float32Array(this.analyser.fftSize);
      }
    } catch {}

    let recorderOptions: MediaRecorderOptions | undefined;
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4;codecs=mp4a.40.2',
      'audio/mp4',
      'audio/aac',
      'audio/ogg;codecs=opus',
    ];
    if (typeof MediaRecorder.isTypeSupported === 'function') {
      for (const c of candidates) {
        if (MediaRecorder.isTypeSupported(c)) {
          recorderOptions = { mimeType: c };
          break;
        }
      }
    }

    try {
      this.mediaRecorder = recorderOptions ? new MediaRecorder(stream, recorderOptions) : new MediaRecorder(stream);
    } catch {
      this.mediaRecorder = new MediaRecorder(stream);
    }

    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.audioChunks.push(e.data);
    };

    const isMp4 = this.mediaRecorder.mimeType?.includes('mp4') || isIOS();
    if (isMp4) {
      this.mediaRecorder.start();
    } else {
      this.mediaRecorder.start(250);
    }
  }

  getFrequencyData(): Uint8Array | null {
    if (this.analyser && this.dataArray) {
      try {
        this.analyser.getByteFrequencyData(this.dataArray as any);
        return this.dataArray;
      } catch {
        return null;
      }
    }
    return null;
  }

  getTimeDomainData(): Float32Array | null {
    if (this.analyser && this.timeDataArray) {
      try {
        this.analyser.getFloatTimeDomainData(this.timeDataArray as any);
        return this.timeDataArray;
      } catch {
        return null;
      }
    }
    return null;
  }

  getSampleRate(): number {
    return this.audioContext?.sampleRate || 44100;
  }

  async stop(): Promise<{ blob: Blob; base64: string; mimeType: string }> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject(new Error('Recorder not started'));
        return;
      }
      this.mediaRecorder.onstop = async () => {
        const mimeType = this.mediaRecorder?.mimeType || (isIOS() ? 'audio/mp4' : 'audio/webm');
        const audioBlob = new Blob(this.audioChunks, { type: mimeType });
        if (this.stream) {
          try {
            this.stream.getTracks().forEach((t) => t.stop());
          } catch {}
          this.stream = null;
        }
        if (this.audioContext && this.audioContext.state !== 'closed') {
          try {
            this.audioContext.close();
          } catch {}
          this.audioContext = null;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.split(',')[1] || '';
          resolve({ blob: audioBlob, base64, mimeType });
        };
        reader.onerror = reject;
        reader.readAsDataURL(audioBlob);
      };
      try {
        if (this.mediaRecorder.state === 'recording') {
          this.mediaRecorder.requestData();
        }
      } catch {}
      try {
        this.mediaRecorder.stop();
      } catch (e) {
        reject(e);
      }
    });
  }

  isRecording(): boolean {
    return this.mediaRecorder !== null && this.mediaRecorder.state === 'recording';
  }
}

export function playCoinChime(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(987.77, now);
    gain1.gain.setValueAtTime(0.14, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1318.51, now + 0.08);
    gain2.gain.setValueAtTime(0.18, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.42);
  } catch {}
}

export function playPurchaseSuccessSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.11, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.35);
    });
  } catch {}
}

export function playKidsMelodyNote(freq: number, duration: number = 0.28): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {}
}
