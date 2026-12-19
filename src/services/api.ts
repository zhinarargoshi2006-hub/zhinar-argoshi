import {
  AssessmentResult,
  TestStep,
  TargetLanguage,
  UILanguage,
} from '../types';

export async function requestTTS(
  text: string,
  voiceName: string = 'Kore',
  language: TargetLanguage = 'en',
  speed: number = 1.0
): Promise<string | null> {
  try {
    const res = await fetch('/api/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, voiceName, language, speed }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.audioBase64 || null;
  } catch (err) {
    console.warn('TTS error:', err);
    return null;
  }
}

export async function assessVoiceInput(params: {
  audioBase64: string;
  mimeType: string;
  targetText?: string;
  language: TargetLanguage;
  taskType?: 'pronunciation' | 'conversation' | 'level_test';
}): Promise<AssessmentResult> {
  if (!params.audioBase64 || params.audioBase64.trim().length < 200) {
    throw new Error('MICROPHONE_AUDIO_REQUIRED');
  }

  let res: Response;
  try {
    res = await fetch('/api/assess-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('NETWORK_UNAVAILABLE');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(res.status === 422 ? 'MICROPHONE_AUDIO_REQUIRED' : 'VOICE_SERVICE_UNAVAILABLE');
  }

  return data;
}

export async function chatWithTutor(params: {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  scenario: string;
  targetLanguage: TargetLanguage;
  uiLanguage?: UILanguage;
  tutorPersona?: string;
  userLevel?: string;
  requestAudio?: boolean;
  voiceName?: string;
  audioBase64?: string;
  mimeType?: string;
}): Promise<{
  replyText: string;
  translation: string;
  phoneticHint?: string;
  heardTranscript?: string;
  audioBase64?: string | null;
  correctionTip?: {
    studentMistake?: string;
    betterWay?: string;
    explanation?: string;
    explanationKurdish?: string;
    explanationArabic?: string;
    explanationBadini?: string;
    pronunciationFocus?: string;
  };
  suggestedReplies: Array<{
    text: string;
    translation: string;
  }>;
}> {
  let res: Response;
  try {
    res = await fetch('/api/tutor-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('NETWORK_UNAVAILABLE');
  }

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.code || (res.status === 422 ? 'NO_SPEECH_DETECTED' : 'TUTOR_UNAVAILABLE'));
  }

  return await res.json();
}

export async function fetchLevelTestSteps(language: TargetLanguage): Promise<TestStep[]> {
  const res = await fetch(`/api/level-test-steps?language=${encodeURIComponent(language)}`);
  if (!res.ok) {
    throw new Error('STEPS_UNAVAILABLE');
  }
  return await res.json();
}

export async function transcribeAudio(params: {
  audioBase64: string;
  mimeType?: string;
  language: TargetLanguage;
}): Promise<string> {
  if (!params.audioBase64 || params.audioBase64.trim().length < 200) {
    throw new Error('MICROPHONE_AUDIO_REQUIRED');
  }
  let res: Response;
  try {
    res = await fetch('/api/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('NETWORK_UNAVAILABLE');
  }
  if (!res.ok) {
    throw new Error(res.status === 422 ? 'MICROPHONE_AUDIO_REQUIRED' : 'VOICE_SERVICE_UNAVAILABLE');
  }
  const data = await res.json();
  return data.transcript || '';
}

export interface TranslationResponse {
  translatedText: string;
  detectedSource: string;
  phonetic?: string;
  alternativeTranslations?: string[];
  wordBreakdown?: Array<{
    original: string;
    translated: string;
    partOfSpeech?: string;
  }>;
  exampleSentences?: Array<{
    source: string;
    target: string;
  }>;
  audioBase64?: string | null;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const clientTranslationCache = new Map<string, TranslationResponse>();

function setClientTranslationCache(key: string, val: TranslationResponse) {
  if (clientTranslationCache.size >= 200) {
    const firstKey = clientTranslationCache.keys().next().value;
    if (firstKey) clientTranslationCache.delete(firstKey);
  }
  clientTranslationCache.set(key, val);
}

export async function translateText(params: {
  text: string;
  sourceLang?: 'auto' | TargetLanguage;
  targetLang: TargetLanguage;
  requestAudio?: boolean;
  domain?: string;
}): Promise<TranslationResponse> {
  if (!params.text || !params.text.trim()) {
    throw new Error('TEXT_REQUIRED');
  }

  const cleanText = params.text.trim();
  const cacheKey = `${params.sourceLang || 'auto'}:${params.targetLang}:${cleanText}`;
  if (!params.requestAudio) {
    const cached = clientTranslationCache.get(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const maxRetries = 3;
  let lastErrorCode = 'TRANSLATION_UNAVAILABLE';

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutMs = attempt < 2 ? 7500 : 12000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...params, text: cleanText }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json().catch(() => null);
      if (res.ok && data?.translatedText && String(data.translatedText).trim()) {
        setClientTranslationCache(cacheKey, data);
        return data;
      }

      if (res.status === 400 && data?.code === 'TEXT_REQUIRED') {
        throw new Error('TEXT_REQUIRED');
      }

      lastErrorCode = data?.code || 'TRANSLATION_UNAVAILABLE';
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err?.message === 'TEXT_REQUIRED') {
        throw err;
      }
      lastErrorCode = err?.name === 'AbortError' ? 'TRANSLATION_UNAVAILABLE' : 'NETWORK_UNAVAILABLE';
    }

    if (attempt < maxRetries) {
      await sleep(220 * (attempt + 1));
    }
  }

  throw new Error(lastErrorCode);
}

export async function translateImageCamera(params: {
  imageBase64: string;
  mimeType: string;
  targetLang: TargetLanguage;
  uiLang?: UILanguage;
}): Promise<{
  extractedText: string;
  translatedText: string;
  detectedSource: string;
  phonetic?: string;
  notes?: string;
}> {
  if (!params.imageBase64 || params.imageBase64.length < 100) {
    throw new Error('IMAGE_REQUIRED');
  }

  const maxRetries = 3;
  let lastErrorCode = 'CAMERA_TRANSLATION_UNAVAILABLE';

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 22000);
    try {
      const res = await fetch('/api/translate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await res.json().catch(() => null);
      if (res.ok && data?.translatedText && String(data.translatedText).trim()) {
        return data;
      }

      if (res.status === 400 || res.status === 422) {
        throw new Error(data?.code || 'CAMERA_NO_TEXT_FOUND');
      }

      lastErrorCode = data?.code || 'CAMERA_TRANSLATION_UNAVAILABLE';
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err?.message === 'IMAGE_REQUIRED' || err?.message === 'CAMERA_NO_TEXT_FOUND') {
        throw err;
      }
      lastErrorCode = err?.name === 'AbortError' ? 'CAMERA_TRANSLATION_UNAVAILABLE' : 'NETWORK_UNAVAILABLE';
    }

    if (attempt < maxRetries) {
      await sleep(350 * (attempt + 1));
    }
  }

  throw new Error(lastErrorCode);
}

export async function expandDictionaryWord(
  query: string,
  sourceLang: TargetLanguage = 'en'
): Promise<import('../types/index.ts').DictionaryEntry | null> {
  const clean = query.trim();
  if (!clean) return null;
  try {
    const res = await fetch('/api/dictionary-expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: clean, sourceLang }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.id || !data?.translations?.en) return null;
    return data;
  } catch {
    return null;
  }
}

export async function translateDictionaryExamples(params: {
  entryId: string;
  targetWord: string;
  englishExamples: Array<{ kind: 'short' | 'medium' | 'long' | 'question' | 'dialogue'; en: string }>;
  targetLang: TargetLanguage;
  uiLang: UILanguage;
}): Promise<Array<{ kind: 'short' | 'medium' | 'long' | 'question' | 'dialogue'; targetText: string; highlightWord: string; uiText?: string }> | null> {
  try {
    const res = await fetch('/api/translate-examples', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data?.examples) ? data.examples : null;
  } catch {
    return null;
  }
}

export async function gradeIeltsWriting(params: {
  track: import('../types/index.ts').IeltsTrack;
  task: 'task1' | 'task2';
  prompt: string;
  responseText: string;
  uiLang: UILanguage;
}): Promise<import('../types/index.ts').IeltsWritingFeedback> {
  let res: Response;
  try {
    res = await fetch('/api/ielts/grade-writing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error('NETWORK_UNAVAILABLE');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.criteria) {
    throw new Error(data?.code || 'IELTS_GRADING_UNAVAILABLE');
  }
  return data;
}

export async function submitIeltsSpeakingTurn(params: {
  part: 'part1' | 'part2' | 'part3';
  topic: string;
  promptText: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  audioBase64?: string;
  mimeType?: string;
  userTranscript?: string;
  durationSeconds?: number;
  requestAudio?: boolean;
  voiceName?: string;
  uiLang: UILanguage;
}): Promise<import('../types/index.ts').IeltsSpeakingFeedback> {
  const hasAudio = Boolean(params.audioBase64 && params.audioBase64.length > 350);
  const timeoutMs = hasAudio ? 35000 : 24000;
  let lastCode = 'IELTS_SPEAKING_UNAVAILABLE';

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch('/api/ielts/speaking-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => null);
      if (res.ok && data?.criteria) {
        return data;
      }
      if (res.status === 400 || res.status === 422) {
        throw new Error(data?.code || (res.status === 422 ? 'NO_SPEECH_DETECTED' : 'SPEECH_REQUIRED'));
      }
      lastCode = data?.code || 'IELTS_SPEAKING_UNAVAILABLE';
    } catch (err: any) {
      clearTimeout(timer);
      const msg = String(err?.message || '');
      if (msg === 'NO_SPEECH_DETECTED' || msg === 'SPEECH_REQUIRED') {
        throw err;
      }
      lastCode = err?.name === 'AbortError' ? 'IELTS_SPEAKING_UNAVAILABLE' : 'NETWORK_UNAVAILABLE';
    }
    if (attempt === 0) {
      await sleep(350);
    }
  }
  throw new Error(lastCode);
}

