import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { get1000TestStepsForLanguage } from './src/data/speakingStages1000.ts';
import type { TargetLanguage } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '50mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client required for gemini-3.5-transcribe & Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LANG_DESCRIPTIONS: Record<string, string> = {
  en: 'English',
  ku: 'Central Kurdish (Sorani script / کوردیی سۆرانی)',
  badini: 'Badini / Bahdini Kurmanji Kurdish (Arabic-based Kurdish script / کوردیی بادینی)',
  ar: 'Modern Standard Arabic (العربية الفصحى)',
  tr: 'Turkish (Türkçe)',
  fa: 'Persian (فارسی)',
  de: 'German (Deutsch)',
  fr: 'French (Français)',
  ru: 'Russian (Русский)',
  zh: 'Mandarin Chinese (简体中文)',
  ja: 'Japanese (日本語)',
  ko: 'Korean (한국어)',
  it: 'Italian (Italiano)',
  es: 'Spanish (Español)',
  pt: 'Portuguese (Português)',
};

function getLangName(code?: string): string {
  if (!code || code === 'auto') return 'Auto-detected language';
  return LANG_DESCRIPTIONS[code] || 'English';
}

function normalizeServerTargetLang(code?: string): TargetLanguage {
  if (code && Object.prototype.hasOwnProperty.call(LANG_DESCRIPTIONS, code)) {
    return code as TargetLanguage;
  }
  return 'en';
}

// Simple bounded in-memory cache for TTS clips
const ttsAudioCache = new Map<string, string>();
function cacheTts(key: string, b64: string) {
  if (ttsAudioCache.size > 160) {
    const firstKey = ttsAudioCache.keys().next().value;
    if (firstKey) ttsAudioCache.delete(firstKey);
  }
  ttsAudioCache.set(key, b64);
}

// Transcribe genuine microphone audio using v1beta gemini-3.5-transcribe (with gemini-4-hydrogen & flash-lite fallbacks)
async function transcribeAudio(
  audioBase64: string,
  mimeType: string = 'audio/webm',
  language: string = 'en'
): Promise<string> {
  const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
  const baseMime = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
  const langName = getLangName(language);
  const promptText = `Transcribe strictly and verbatim what was spoken in this audio.
Expected language: ${langName}.
If the audio is silent, unintelligible noise, or contains no speech, respond with exact text: [SILENT].
Do not invent words. Return ONLY the verbatim transcript text.`;

  // 1. Primary ASR: gemini-3.5-transcribe via audioAi.interactions.create (requires apiVersion: 'v1beta')
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const interaction = await withTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            { type: 'audio', data: cleanBase64, mime_type: baseMime },
            { type: 'text', text: promptText },
          ],
          store: false,
        }),
        14000,
        `TRANSCRIBE_35_${attempt}`
      );
      const out = interaction.output_text?.trim() || '';
      if (out) return out;
      // Completed cleanly with no speech output
      if (interaction.status === 'completed') {
        return '[SILENT]';
      }
    } catch (err: any) {
      const msg = String(err?.message || err);
      console.warn(`Transcribe model gemini-3.5-transcribe (attempt ${attempt}) warning:`, msg);
      if (attempt === 1 && (msg.includes('503') || msg.includes('429') || msg.includes('TIMEOUT'))) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }

  // 2. Fallback multimodal interactions via gemini-4-hydrogen & gemini-3.5-flash-lite
  for (const fallbackModel of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const) {
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: fallbackModel,
          input: [
            { type: 'audio', data: cleanBase64, mime_type: baseMime },
            { type: 'text', text: promptText },
          ],
          generation_config:
            fallbackModel === 'gemini-4-hydrogen' ? { thinking_level: 'low' } : undefined,
          store: false,
        }),
        12000,
        `TRANSCRIBE_${fallbackModel}`
      );
      const out = interaction.output_text?.trim() || '';
      if (out) return out;
      if (interaction.status === 'completed') return '[SILENT]';
    } catch (err: any) {
      console.warn(`Transcribe model ${fallbackModel} warning:`, err?.message || err);
    }
  }

  throw new Error('Speech transcription service unavailable.');
}

// Fast TTS generation via v1beta audioAi.interactions.create (gemini-3.8-flash-lite-tts)
async function synthesizeSpeech(
  text: string,
  voiceName: string = 'Kore',
  language: string = 'en',
  speed: number = 1.0
): Promise<string | null> {
  const cleanText = text.trim().slice(0, 600);
  if (!cleanText) return null;

  const isSlow = speed < 0.85;
  const cacheKey = `${language}:${voiceName}:${isSlow ? 'slow' : 'norm'}:${cleanText}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) return cached;

  const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
  const pickedVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';
  const styleDesc = isSlow
    ? `Clear, slow, learner-friendly articulation in ${getLangName(language)}`
    : `Natural, warm pronunciation in ${getLangName(language)}`;

  try {
    const interaction = await withTimeout(
      audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: styleDesc,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              voice: pickedVoice,
            },
          ],
        },
        store: false,
      }),
      12000,
      'TTS_LITE'
    );

    const audioData = interaction.output_audio?.data;
    if (audioData) {
      cacheTts(cacheKey, audioData);
      return audioData;
    }
    return null;
  } catch (err: any) {
    console.warn('TTS synthesis note:', err?.message || err);
    return null;
  }
}

// 0. Fast connectivity health check (used to confirm online/offline status accurately)
app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ok: true });
});

// 1. Level test steps for all 15 languages
app.get('/api/level-test-steps', (req, res) => {
  const lang = ((req.query.language as string) || 'en') as TargetLanguage;
  const steps = get1000TestStepsForLanguage(lang).slice(0, 120);
  res.json(steps);
});

// 2. Text-to-Speech endpoint (supports slow clear mode & 15 languages)
app.post('/api/speak', async (req, res) => {
  try {
    const { text, voiceName = 'Kore', language = 'en', speed = 1.0 } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required for speech synthesis.' });
    }
    const audioBase64 = await synthesizeSpeech(text, voiceName, language, Number(speed) || 1.0);
    if (!audioBase64) {
      return res.status(503).json({ error: 'Audio synthesis temporarily unavailable.' });
    }
    res.json({ audioBase64, mimeType: 'audio/wav' });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'TTS server error' });
  }
});

// 3. Dedicated speech-to-text transcription endpoint
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType = 'audio/webm', language = 'en' } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.length < 300) {
      return res.status(400).json({ error: 'Valid microphone audio is required.' });
    }
    const transcript = await transcribeAudio(audioBase64, mimeType, language);
    if (transcript === '[SILENT]') {
      return res.status(422).json({ error: 'No clear speech detected in recording. Please speak closer to the microphone.' });
    }
    res.json({ transcript });
  } catch (err: any) {
    res.status(502).json({ error: err?.message || 'Transcription error' });
  }
});

// 4. Real Microphone Voice Assessment Endpoint (NEVER grades from typed text)
app.post('/api/assess-voice', async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType = 'audio/webm',
      targetText = '',
      language = 'en',
      taskType = 'pronunciation',
    } = req.body || {};

    if (!audioBase64 || typeof audioBase64 !== 'string' || audioBase64.trim().length < 400) {
      return res.status(400).json({
        error: 'Microphone recording is required. Speaking evaluations cannot be graded from typed text.',
      });
    }

    // First transcribe verbatim speech from actual audio
    const recognizedText = await transcribeAudio(audioBase64, mimeType, language);
    if (!recognizedText || recognizedText === '[SILENT]') {
      return res.status(422).json({
        error: 'No audible speech detected. Please record your voice clearly and try again.',
      });
    }

    const targetLangName = getLangName(language);
    const evalPrompt = `You are a strict, fair, encouraging multilingual pronunciation and CEFR speaking examiner in ZIMAN SAZ.
Target language being practiced: ${targetLangName}
Task type: ${taskType}
Expected / prompt reference text (if provided): "${targetText}"
Verbatim learner spoken transcription: "${recognizedText}"

Also consider the raw audio attached for intonation, clarity, hesitation, and phoneme accuracy.
Score honestly from 0 to 100:
- If the learner barely spoke or said unrelated words to the target text, reflect that faithfully in the score (0-45).
- Provide detailed word-by-word analysis for words spoken.
- Provide constructive feedback in 4 languages: Sorani Kurdish (feedbackKurdish), Badini Kurdish (feedbackBadini), Arabic (feedbackArabic), and English (feedbackEnglish).
- Identify grammar or phrasing corrections if applicable.
- Output strictly valid JSON matching the schema.`;

    const cleanAudioB64 = audioBase64.replace(/^data:[^;]+;base64,/, '').trim();
    const cleanAudioMime = (mimeType || 'audio/webm').split(';')[0].trim() || 'audio/webm';
    const audioPart = {
      inlineData: {
        mimeType: cleanAudioMime,
        data: cleanAudioB64,
      },
    };

    const assessSchema = {
      type: Type.OBJECT,
      properties: {
        overallScore: { type: Type.INTEGER },
        cefrLevel: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
        scores: {
          type: Type.OBJECT,
          properties: {
            pronunciation: { type: Type.INTEGER },
            fluency: { type: Type.INTEGER },
            vocabulary: { type: Type.INTEGER },
            grammar: { type: Type.INTEGER },
          },
          required: ['pronunciation', 'fluency', 'vocabulary', 'grammar'],
        },
        feedbackKurdish: { type: Type.STRING },
        feedbackBadini: { type: Type.STRING },
        feedbackArabic: { type: Type.STRING },
        feedbackEnglish: { type: Type.STRING },
        phoneticGuide: { type: Type.STRING },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
        wordsAnalysis: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              status: { type: Type.STRING, enum: ['excellent', 'good', 'needs_work'] },
              phonetic: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ['word', 'status'],
          },
        },
        corrections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING },
              improved: { type: Type.STRING },
              explanationKurdish: { type: Type.STRING },
              explanationBadini: { type: Type.STRING },
              explanationArabic: { type: Type.STRING },
              explanationEnglish: { type: Type.STRING },
            },
            required: ['original', 'improved', 'explanationKurdish', 'explanationEnglish'],
          },
        },
      },
      required: [
        'overallScore',
        'cefrLevel',
        'scores',
        'feedbackKurdish',
        'feedbackBadini',
        'feedbackArabic',
        'feedbackEnglish',
      ],
    };

    let parsed: Record<string, any> = {};
    for (const modelName of ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'] as const) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: { parts: [audioPart, { text: evalPrompt }] },
            config: {
              ...(modelName === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseMimeType: 'application/json',
              responseSchema: assessSchema,
            },
          }),
          11000,
          `ASSESS_${modelName}`
        );
        const candidate = parseSafeJson(response.text);
        if (typeof candidate?.overallScore === 'number' && candidate?.feedbackEnglish) {
          parsed = candidate;
          break;
        }
      } catch (err: any) {
        console.warn(`Assess-voice ${modelName} warning:`, err?.message || err);
      }
    }

    if (typeof parsed.overallScore !== 'number') {
      return res.status(502).json({
        error: 'Unable to analyze microphone audio right now. Please try again.',
      });
    }

    res.json({
      recognizedText,
      detectedLanguage: language,
      ...parsed,
      timestamp: Date.now(),
    });
  } catch (err: any) {
    console.error('Assess-voice error:', err);
    res.status(502).json({
      error: err?.message || 'Unable to analyze microphone audio right now. Please try again.',
    });
  }
});

// 5. Real AI Voice Conversation Friend (evaluates grammar & pronunciation, no canned replies)
app.post('/api/tutor-chat', async (req, res) => {
  try {
    const {
      messages = [],
      scenario = 'daily',
      targetLanguage = 'en',
      uiLanguage = 'ku',
      tutorPersona = 'Dr. Sara',
      userLevel = 'A1',
      requestAudio = false,
      voiceName = 'Kore',
      audioBase64,
      mimeType = 'audio/webm',
    } = req.body || {};

    let updatedMessages = Array.isArray(messages) ? [...messages] : [];
    let heardSpeech = '';

    if (audioBase64 && typeof audioBase64 === 'string' && audioBase64.length > 350) {
      heardSpeech = await transcribeAudio(audioBase64, mimeType, targetLanguage);
      if (!heardSpeech || heardSpeech === '[SILENT]') {
        return res.status(422).json({
          code: 'NO_SPEECH_DETECTED',
          error: 'No clear speech detected in recording. Please speak closer to the microphone.',
        });
      }
      // Replace temporary placeholder bubble with actual transcribed speech if present at end
      if (
        updatedMessages.length > 0 &&
        updatedMessages[updatedMessages.length - 1]?.role === 'user' &&
        /^\[.*\]$/.test(String(updatedMessages[updatedMessages.length - 1]?.content || '').trim())
      ) {
        updatedMessages[updatedMessages.length - 1] = { role: 'user', content: heardSpeech };
      } else {
        updatedMessages.push({ role: 'user', content: heardSpeech });
      }
    }

    const lastUserMessage = [...updatedMessages].reverse().find((m) => m.role === 'user')?.content || '';
    if (!lastUserMessage) {
      return res.status(400).json({ error: 'Please speak or enter a message to continue the conversation.' });
    }

    const targetLangName = getLangName(targetLanguage);
    const uiLangName = getLangName(uiLanguage);

    const historyBlock = updatedMessages
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.content}`)
      .join('\n');

    const prompt = `You are ${tutorPersona}, an interactive AI language partner in ZIMAN SAZ.
Target language the learner is practicing: ${targetLangName}
Learner's UI explanation language: ${uiLangName}
Scenario topic: ${scenario}
Learner CEFR level: ${userLevel}
${heardSpeech ? `Note: The learner's latest turn came from live microphone audio transcribed as: "${heardSpeech}"` : ''}

Conversation history:
${historyBlock}

INSTRUCTIONS (be concise so audio chat stays fast):
1. replyText: 2 natural sentences in ${targetLangName} advancing the scenario, ending with a question.
2. translation: concise translation of replyText into ${uiLangName}.
3. correctionTip: inspect ONLY the learner's latest turn ("${lastUserMessage}"):
   - studentMistake: exact short faulty phrase ONLY (or "" if spotless; never put explanations here).
   - betterWay: short natural phrasing in ${targetLangName}.
   - explanation, explanationKurdish (Sorani), explanationBadini (Badini), explanationArabic: 1 short helpful sentence each.
   - pronunciationFocus: 1 short sound/stress tip.
4. suggestedReplies: 2 short natural replies in ${targetLangName} with ${uiLangName} translations.
Return strictly valid JSON.`;

    const tutorSchema = {
      type: Type.OBJECT,
      properties: {
        replyText: { type: Type.STRING },
        translation: { type: Type.STRING },
        phoneticHint: { type: Type.STRING },
        correctionTip: {
          type: Type.OBJECT,
          properties: {
            studentMistake: { type: Type.STRING },
            betterWay: { type: Type.STRING },
            explanation: { type: Type.STRING },
            explanationKurdish: { type: Type.STRING },
            explanationBadini: { type: Type.STRING },
            explanationArabic: { type: Type.STRING },
            pronunciationFocus: { type: Type.STRING },
          },
          required: [
            'studentMistake',
            'betterWay',
            'explanation',
            'explanationKurdish',
            'explanationBadini',
            'explanationArabic',
            'pronunciationFocus',
          ],
        },
        suggestedReplies: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              translation: { type: Type.STRING },
            },
            required: ['text', 'translation'],
          },
        },
      },
      required: ['replyText', 'translation', 'correctionTip', 'suggestedReplies'],
    };

    let parsed: Record<string, any> = {};
    for (const [modelName, timeoutMs] of [
      ['gemini-3.1-flash-lite', 12000],
      ['gemini-3.5-flash-lite', 10000],
      ['gemini-4-hydrogen', 12000],
    ] as const) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              ...(modelName === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseMimeType: 'application/json',
              responseSchema: tutorSchema,
            },
          }),
          timeoutMs,
          `TUTOR_${modelName}`
        );
        const candidate = parseSafeJson(response.text);
        if (candidate?.replyText && String(candidate.replyText).trim()) {
          parsed = candidate;
          break;
        }
      } catch (err: any) {
        console.warn(`Tutor-chat ${modelName} warning:`, err?.message || err);
      }
    }

    if (!parsed.replyText || !String(parsed.replyText).trim()) {
      return res.status(502).json({ code: 'TUTOR_UNAVAILABLE' });
    }

    let replyAudio: string | null = null;
    if (requestAudio && parsed.replyText) {
      replyAudio = await synthesizeSpeech(parsed.replyText, voiceName, targetLanguage, 1.0);
    }

    res.json({
      ...parsed,
      heardTranscript: heardSpeech || undefined,
      audioBase64: replyAudio,
    });
  } catch (err: any) {
    console.error('Tutor-chat error:', err);
    res.status(502).json({
      code: 'TUTOR_UNAVAILABLE',
    });
  }
});

function parseSafeJson(raw?: string | null): Record<string, any> {
  if (!raw || typeof raw !== 'string') return {};
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {
        return {};
      }
    }
    return {};
  }
}

// 6. Fast Complete Translator across all 15 languages (< 5s target with cache & lean prompt)
const translationCache = new Map<
  string,
  { translatedText: string; detectedSource: string; phonetic?: string }
>();

function setTranslationCache(
  key: string,
  val: { translatedText: string; detectedSource: string; phonetic?: string }
) {
  if (translationCache.size >= 500) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey) translationCache.delete(firstKey);
  }
  translationCache.set(key, val);
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label}_TIMEOUT`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

app.post('/api/translate', async (req, res) => {
  try {
    const { text, sourceLang = 'auto', targetLang: rawTarget = 'ku', requestAudio = false } = req.body || {};
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ code: 'TEXT_REQUIRED' });
    }

    const targetLang = normalizeServerTargetLang(rawTarget);
    const cleanInput = text.trim().slice(0, 4000);
    const cacheKey = `${sourceLang}:${targetLang}:${cleanInput}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      let audioBase64: string | null = null;
      if (requestAudio && cached.translatedText) {
        audioBase64 = await synthesizeSpeech(cached.translatedText, 'Kore', targetLang, 1.0);
      }
      return res.json({ ...cached, audioBase64 });
    }

    const srcName = getLangName(sourceLang);
    const tgtName = getLangName(targetLang);
    const scriptHint =
      targetLang === 'ku'
        ? ' Use Sorani Kurdish Arabic script only.'
        : targetLang === 'badini'
        ? ' Use Badini Kurmanji Arabic-script Kurdish only.'
        : '';

    const shortPrompt = `Translate accurately and completely from ${srcName} to ${tgtName}.${scriptHint}
Return JSON strictly with:
- translatedText: the translation in ${tgtName}
- detectedSource: concise English name of the input language (e.g. "Arabic", "English", "Turkish", "Central Kurdish")
- phonetic: concise Latin transliteration of translatedText ONLY (how to pronounce the output in ${tgtName}; never transliterate the source input).
Text: ${cleanInput}`;

    const compactSchema = {
      type: Type.OBJECT,
      properties: {
        translatedText: { type: Type.STRING },
        detectedSource: { type: Type.STRING },
        phonetic: { type: Type.STRING },
      },
      required: ['translatedText', 'detectedSource'],
    };

    let parsed: Record<string, any> = {};

    // Primary fast attempts: gemini-3.5-flash-lite then gemini-3.1-flash-lite (~0.6-1.8s)
    const fastModels = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    for (let i = 0; i < fastModels.length; i++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: fastModels[i],
            contents: shortPrompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: compactSchema,
            },
          }),
          i === 0 ? 4500 : 5000,
          `FAST_${fastModels[i]}`
        );
        const candidate = parseSafeJson(response.text);
        if (candidate?.translatedText && String(candidate.translatedText).trim()) {
          parsed = candidate;
          break;
        }
      } catch (modelErr: any) {
        console.warn(`Translate ${fastModels[i]} attempt ${i + 1}:`, modelErr?.message || modelErr);
      }
    }

    // Fallback to gemini-4-hydrogen only if fast models did not succeed
    if (!parsed.translatedText || !String(parsed.translatedText).trim()) {
      try {
        const backupRes = await withTimeout(
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: shortPrompt,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: 'application/json',
              responseSchema: compactSchema,
            },
          }),
          7500,
          'HYDROGEN_BACKUP'
        );
        const backupCandidate = parseSafeJson(backupRes.text);
        if (backupCandidate?.translatedText && String(backupCandidate.translatedText).trim()) {
          parsed = backupCandidate;
        }
      } catch (fallbackErr: any) {
        console.warn('Translate hydrogen backup warning:', fallbackErr?.message || fallbackErr);
      }
    }

    if (!parsed.translatedText || !String(parsed.translatedText).trim()) {
      return res.status(502).json({ code: 'TRANSLATION_UNAVAILABLE' });
    }

    const resultPayload = {
      translatedText: String(parsed.translatedText).trim(),
      detectedSource: String(parsed.detectedSource || srcName).trim(),
      phonetic: parsed.phonetic ? String(parsed.phonetic).trim() : undefined,
    };

    setTranslationCache(cacheKey, resultPayload);

    let audioBase64: string | null = null;
    if (requestAudio && resultPayload.translatedText) {
      audioBase64 = await synthesizeSpeech(resultPayload.translatedText, 'Kore', targetLang, 1.0);
    }

    res.json({
      ...resultPayload,
      audioBase64,
    });
  } catch (err: any) {
    console.error('Translate error:', err);
    res.status(502).json({
      code: 'TRANSLATION_UNAVAILABLE',
    });
  }
});

// 7. Camera / Image OCR & Translation via Gemini Vision
app.post('/api/translate-image', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', targetLang: rawTarget = 'ku' } = req.body || {};
    if (!imageBase64 || typeof imageBase64 !== 'string' || imageBase64.length < 100) {
      return res.status(400).json({ code: 'IMAGE_REQUIRED' });
    }

    const targetLang = normalizeServerTargetLang(rawTarget);
    const cleanB64 = imageBase64.replace(/^data:[^;]+;base64,/, '');
    const tgtName = getLangName(targetLang);

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          { inlineData: { mimeType, data: cleanB64 } },
          {
            text: `Read all visible printed or handwritten text in this image accurately, then translate it completely into ${tgtName}. Return strictly JSON with extractedText, translatedText, detectedSource, phonetic (Latin guide for translatedText ONLY), and notes.`,
          },
        ],
      },
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            extractedText: { type: Type.STRING },
            translatedText: { type: Type.STRING },
            detectedSource: { type: Type.STRING },
            phonetic: { type: Type.STRING },
            notes: { type: Type.STRING },
          },
          required: ['extractedText', 'translatedText', 'detectedSource'],
        },
      },
    });

    const parsed = parseSafeJson(response.text);
    if (!parsed.translatedText || !String(parsed.translatedText).trim()) {
      return res.status(422).json({ code: 'CAMERA_NO_TEXT_FOUND' });
    }
    res.json(parsed);
  } catch (err: any) {
    console.error('Image translate error:', err);
    res.status(502).json({
      code: 'CAMERA_TRANSLATION_UNAVAILABLE',
    });
  }
});

// 8. Online Dictionary Rare-Word / Phrase Expansion with Sorani & Badini validation
const dictionaryExpandCache = new Map<string, any>();

function isValidKurdishArabicScript(text: string): boolean {
  const clean = (text || '').trim();
  if (!clean) return false;
  return /[\u0600-\u06FF\u0750-\u077F]/.test(clean) && !/[a-zA-Z]{3,}/.test(clean);
}

app.post('/api/dictionary-expand', async (req, res) => {
  try {
    const { query = '', sourceLang: rawSource = 'en' } = req.body || {};
    const sourceLang = normalizeServerTargetLang(rawSource);
    const cleanQuery = String(query).trim().slice(0, 120);
    if (!cleanQuery) {
      return res.status(400).json({ code: 'QUERY_REQUIRED' });
    }

    const cacheKey = `${sourceLang}:${cleanQuery.toLowerCase()}`;
    const cached = dictionaryExpandCache.get(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const prompt = `Create a complete multilingual dictionary entry for the word or short phrase "${cleanQuery}" (source hint: ${getLangName(sourceLang)}).
Provide accurate meanings in all 15 languages:
en (English), ku (Central Kurdish Sorani in Arabic script ONLY), badini (Badini Kurmanji Kurdish in Arabic script ONLY — must be genuine Badini and distinct from Sorani), ar (Arabic), tr (Turkish), fa (Persian), de (German), fr (French), ru (Russian), zh (Simplified Chinese), ja (Japanese), ko (Korean), it (Italian), es (Spanish), pt (Portuguese).
Ensure ku and badini use authentic Kurdish Arabic script (e.g. سڵاو / سڵاڤ) and never Latin letters.
Also provide CEFR level (A1..C2), category (daily, travel, work, health, school, business, technology, family, food, emotions), partOfSpeech (noun, verb, adjective, adverb, phrase, preposition, conjunction, pronoun), IPA/phonetic guide, forms, synonyms, antonyms, collocations, and 5 REAL natural example sentences (short, medium, long, question, dialogue) written specifically for this word using the target word naturally in en, ku, badini, ar, pt (NEVER template sentences or _____ slots).
Return strictly valid JSON.`;

    let parsed: Record<string, any> = {};
    for (const modelName of ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  cefr: { type: Type.STRING, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
                  category: {
                    type: Type.STRING,
                    enum: ['daily', 'travel', 'work', 'health', 'school', 'business', 'technology', 'family', 'food', 'emotions'],
                  },
                  partOfSpeech: {
                    type: Type.STRING,
                    enum: ['noun', 'verb', 'adjective', 'adverb', 'phrase', 'preposition', 'conjunction', 'pronoun'],
                  },
                  phonetic: { type: Type.STRING },
                  translations: {
                    type: Type.OBJECT,
                    properties: {
                      en: { type: Type.STRING },
                      ku: { type: Type.STRING },
                      badini: { type: Type.STRING },
                      ar: { type: Type.STRING },
                      tr: { type: Type.STRING },
                      fa: { type: Type.STRING },
                      de: { type: Type.STRING },
                      fr: { type: Type.STRING },
                      ru: { type: Type.STRING },
                      zh: { type: Type.STRING },
                      ja: { type: Type.STRING },
                      ko: { type: Type.STRING },
                      it: { type: Type.STRING },
                      es: { type: Type.STRING },
                      pt: { type: Type.STRING },
                    },
                    required: ['en', 'ku', 'badini', 'ar', 'tr', 'fa', 'de', 'fr', 'ru', 'zh', 'ja', 'ko', 'it', 'es', 'pt'],
                  },
                  forms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
                  wordFamily: { type: Type.ARRAY, items: { type: Type.STRING } },
                  collocations: { type: Type.ARRAY, items: { type: Type.STRING } },
                  idiomEn: { type: Type.STRING },
                  idiomKu: { type: Type.STRING },
                  idiomBadini: { type: Type.STRING },
                  idiomAr: { type: Type.STRING },
                  multilingualExamples: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        kind: { type: Type.STRING, enum: ['short', 'medium', 'long', 'question', 'dialogue'] },
                        en: { type: Type.STRING },
                        ku: { type: Type.STRING },
                        badini: { type: Type.STRING },
                        ar: { type: Type.STRING },
                        pt: { type: Type.STRING },
                      },
                      required: ['kind', 'en', 'ku', 'badini', 'ar', 'pt'],
                    },
                  },
                },
                required: ['cefr', 'category', 'partOfSpeech', 'phonetic', 'translations', 'multilingualExamples'],
              },
            },
          }),
          9500,
          `DICT_EXPAND_${modelName}`
        );
        const candidate = parseSafeJson(response.text);
        if (candidate?.translations?.en) {
          parsed = candidate;
          break;
        }
      } catch (err: any) {
        console.warn(`Dictionary expand ${modelName} warning:`, err?.message || err);
      }
    }

    const t = parsed.translations || {};
    if (!t.en || !t.ku || !t.badini || !isValidKurdishArabicScript(t.ku) || !isValidKurdishArabicScript(t.badini)) {
      return res.status(422).json({ code: 'INVALID_KURDISH_ENTRY' });
    }

    const validExamples = Array.isArray(parsed.multilingualExamples)
      ? parsed.multilingualExamples.filter(
          (ex: any) => ex?.en && ex?.ku && ex?.badini && ex?.ar && ex?.pt && isValidKurdishArabicScript(ex.ku) && isValidKurdishArabicScript(ex.badini)
        ).slice(0, 5)
      : [];

    const entry = {
      id: `ai_${Date.now()}_${cleanQuery.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'word'}`,
      cefr: parsed.cefr || 'B1',
      category: parsed.category || 'daily',
      partOfSpeech: parsed.partOfSpeech || 'noun',
      phonetic: parsed.phonetic || '',
      svgKind: 'book',
      translations: t,
      forms: Array.isArray(parsed.forms) ? parsed.forms.slice(0, 4) : [t.en],
      synonyms: Array.isArray(parsed.synonyms) ? parsed.synonyms.slice(0, 4) : [],
      antonyms: Array.isArray(parsed.antonyms) ? parsed.antonyms.slice(0, 4) : [],
      wordFamily: Array.isArray(parsed.wordFamily) ? parsed.wordFamily.slice(0, 4) : [],
      collocations: Array.isArray(parsed.collocations) ? parsed.collocations.slice(0, 4) : [],
      idiom: parsed.idiomEn
        ? {
            en: parsed.idiomEn,
            ku: parsed.idiomKu || parsed.idiomEn,
            badini: parsed.idiomBadini || parsed.idiomKu || parsed.idiomEn,
            ar: parsed.idiomAr || parsed.idiomEn,
          }
        : undefined,
      examples: [],
      multilingualExamples: validExamples,
      isPhrase: String(t.en).trim().includes(' '),
      isOnlineExpanded: true,
    };

    if (dictionaryExpandCache.size >= 300) {
      const firstKey = dictionaryExpandCache.keys().next().value;
      if (firstKey) dictionaryExpandCache.delete(firstKey);
    }
    dictionaryExpandCache.set(cacheKey, entry);
    res.json(entry);
  } catch (err: any) {
    console.warn('Dictionary expand warning:', err?.message || err);
    res.status(502).json({ code: 'DICT_EXPAND_UNAVAILABLE' });
  }
});

// 9. Translate Real Dictionary Example Sentences for Remaining Languages & Cache
const exampleTranslateCache = new Map<string, any>();

app.post('/api/translate-examples', async (req, res) => {
  try {
    const {
      entryId = '',
      targetWord = '',
      englishExamples = [],
      targetLang: rawTarget = 'en',
      uiLang = 'ku',
    } = req.body || {};

    const targetLang = normalizeServerTargetLang(rawTarget);
    if (!entryId || !Array.isArray(englishExamples) || englishExamples.length === 0) {
      return res.status(400).json({ code: 'INVALID_REQUEST' });
    }

    const cacheKey = `${entryId}:${targetLang}`;
    const cached = exampleTranslateCache.get(cacheKey);
    if (cached) {
      return res.json({ examples: cached });
    }

    const tgtName = getLangName(targetLang);
    const prompt = `Translate these 5 real English dictionary example sentences naturally into ${tgtName}, making sure each translated sentence expresses the meaning of "${targetWord}" accurately and naturally. Also set highlightWord to the exact inflected word/phrase inside that ${tgtName} sentence (or "${targetWord}" if invariant).
Input JSON:
${JSON.stringify(englishExamples.slice(0, 5))}`;

    let translatedList: any[] = [];
    for (const modelName of ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    kind: { type: Type.STRING, enum: ['short', 'medium', 'long', 'question', 'dialogue'] },
                    targetText: { type: Type.STRING },
                    highlightWord: { type: Type.STRING },
                  },
                  required: ['kind', 'targetText', 'highlightWord'],
                },
              },
            },
          }),
          7500,
          `TR_EX_${modelName}`
        );
        const arr = parseSafeJson(response.text);
        if (Array.isArray(arr) && arr.length > 0 && arr[0]?.targetText) {
          translatedList = arr.slice(0, 5);
          break;
        }
      } catch (err: any) {
        console.warn(`Translate examples ${modelName} warning:`, err?.message || err);
      }
    }

    if (translatedList.length === 0) {
      return res.status(502).json({ code: 'TRANSLATION_UNAVAILABLE' });
    }

    if (exampleTranslateCache.size >= 500) {
      const firstKey = exampleTranslateCache.keys().next().value;
      if (firstKey) exampleTranslateCache.delete(firstKey);
    }
    exampleTranslateCache.set(cacheKey, translatedList);
    res.json({ examples: translatedList, uiLang });
  } catch (err: any) {
    console.warn('Translate examples warning:', err?.message || err);
    res.status(502).json({ code: 'TRANSLATION_UNAVAILABLE' });
  }
});

// 10. IELTS Writing AI Marking (Academic & General Task 1 & 2, half-band steps 0.0..9.0)
function snapHalfBand(value: any): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const clamped = Math.max(0, Math.min(9, num));
  return Math.round(clamped * 2) / 2;
}

function countWords(text: string): number {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

app.post('/api/ielts/grade-writing', async (req, res) => {
  try {
    const {
      track = 'academic',
      task = 'task2',
      prompt = '',
      responseText = '',
      uiLang = 'ku',
    } = req.body || {};

    const cleanResponse = String(responseText || '').trim().slice(0, 12000);
    if (cleanResponse.length < 20) {
      return res.status(400).json({ code: 'RESPONSE_TOO_SHORT' });
    }

    const cleanTrack = track === 'general' ? 'general' : 'academic';
    const cleanTask = task === 'task1' ? 'task1' : 'task2';
    const wordCount = countWords(cleanResponse);
    const minTarget = cleanTask === 'task1' ? 150 : 250;

    const evalPrompt = `You are a strict, fair IELTS Writing practice evaluator for ZIMAN SAZ.
Track: ${cleanTrack === 'academic' ? 'Academic' : 'General Training'}
Task: ${cleanTask === 'task1' ? 'Task 1 (min 150 words)' : 'Task 2 Essay (min 250 words)'}
Actual word count: ${wordCount} (minimum recommended: ${minTarget})
Task Prompt:
${String(prompt || '').trim().slice(0, 1500)}

Candidate Response:
${cleanResponse}

Grade honestly on the 4 official IELTS Writing criteria in half-band steps (0.0 to 9.0, e.g., 5.0, 5.5, 6.0, 6.5, 7.0):
- taskAchievement (Task Achievement / Task Response)
- coherenceCohesion (Coherence and Cohesion)
- lexicalResource (Lexical Resource)
- grammaticalRange (Grammatical Range and Accuracy)

Provide:
1. criteriaComments: concise English feedback for each of the 4 criteria.
2. summary: a 2-sentence encouraging, realistic practice summary in ALL 4 languages:
   - en: English
   - ku: Central Kurdish (Sorani, Arabic script ONLY — NEVER Latin letters)
   - badini: Badini Kurmanji Kurdish (Arabic script ONLY — distinct authentic Badini, NEVER Latin letters)
   - ar: Modern Standard Arabic
3. grammarCorrections: 3 to 5 specific real mistakes from the candidate text (exact original phrase, improved phrase, explanation in en/ku/badini/ar). If very few mistakes, show style refinements.
4. vocabUpgrades: 3 to 5 specific word/phrase upgrades from basic to Band 7.5+ academic/natural English with an example sentence.
5. modelImprovedVersion: a clean, coherent improved version of the candidate's response keeping their ideas while raising clarity, vocabulary, and grammar.

This is a practice estimate only, never an official IELTS certificate. Return strictly valid JSON.`;

    const multiLangTextSchema = {
      type: Type.OBJECT,
      properties: {
        en: { type: Type.STRING },
        ku: { type: Type.STRING },
        badini: { type: Type.STRING },
        ar: { type: Type.STRING },
      },
      required: ['en', 'ku', 'badini', 'ar'],
    };

    let parsed: Record<string, any> | null = null;
    for (const modelName of ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: evalPrompt,
            config: {
              responseMimeType: 'application/json',
              ...(modelName === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  criteria: {
                    type: Type.OBJECT,
                    properties: {
                      taskAchievement: { type: Type.NUMBER },
                      coherenceCohesion: { type: Type.NUMBER },
                      lexicalResource: { type: Type.NUMBER },
                      grammaticalRange: { type: Type.NUMBER },
                    },
                    required: ['taskAchievement', 'coherenceCohesion', 'lexicalResource', 'grammaticalRange'],
                  },
                  criteriaComments: {
                    type: Type.OBJECT,
                    properties: {
                      taskAchievement: { type: Type.STRING },
                      coherenceCohesion: { type: Type.STRING },
                      lexicalResource: { type: Type.STRING },
                      grammaticalRange: { type: Type.STRING },
                    },
                    required: ['taskAchievement', 'coherenceCohesion', 'lexicalResource', 'grammaticalRange'],
                  },
                  summary: multiLangTextSchema,
                  grammarCorrections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        original: { type: Type.STRING },
                        improved: { type: Type.STRING },
                        explanation: multiLangTextSchema,
                      },
                      required: ['original', 'improved', 'explanation'],
                    },
                  },
                  vocabUpgrades: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        basic: { type: Type.STRING },
                        upgraded: { type: Type.STRING },
                        example: { type: Type.STRING },
                      },
                      required: ['basic', 'upgraded', 'example'],
                    },
                  },
                  modelImprovedVersion: { type: Type.STRING },
                },
                required: [
                  'criteria',
                  'criteriaComments',
                  'summary',
                  'grammarCorrections',
                  'vocabUpgrades',
                  'modelImprovedVersion',
                ],
              },
            },
          }),
          18000,
          `IELTS_WRITE_${modelName}`
        );
        const candidate = parseSafeJson(response.text);
        if (candidate?.criteria && candidate?.summary?.en) {
          parsed = candidate;
          break;
        }
      } catch (err: any) {
        console.warn(`IELTS grade-writing ${modelName} warning:`, err?.message || err);
      }
    }

    if (!parsed) {
      return res.status(502).json({ code: 'IELTS_GRADING_UNAVAILABLE', error: 'Writing evaluator temporarily unavailable. Please try again.' });
    }

    const criteria = {
      taskAchievement: snapHalfBand(parsed.criteria.taskAchievement),
      coherenceCohesion: snapHalfBand(parsed.criteria.coherenceCohesion),
      lexicalResource: snapHalfBand(parsed.criteria.lexicalResource),
      grammaticalRange: snapHalfBand(parsed.criteria.grammaticalRange),
    };
    const overallBand = snapHalfBand(
      (criteria.taskAchievement +
        criteria.coherenceCohesion +
        criteria.lexicalResource +
        criteria.grammaticalRange) /
        4
    );

    res.json({
      overallBand,
      wordCount,
      criteria,
      criteriaComments: {
        taskAchievement: String(parsed.criteriaComments?.taskAchievement || ''),
        coherenceCohesion: String(parsed.criteriaComments?.coherenceCohesion || ''),
        lexicalResource: String(parsed.criteriaComments?.lexicalResource || ''),
        grammaticalRange: String(parsed.criteriaComments?.grammaticalRange || ''),
      },
      summary: {
        en: String(parsed.summary?.en || ''),
        ku: String(parsed.summary?.ku || parsed.summary?.en || ''),
        badini: String(parsed.summary?.badini || parsed.summary?.ku || parsed.summary?.en || ''),
        ar: String(parsed.summary?.ar || parsed.summary?.en || ''),
      },
      grammarCorrections: Array.isArray(parsed.grammarCorrections) ? parsed.grammarCorrections.slice(0, 6) : [],
      vocabUpgrades: Array.isArray(parsed.vocabUpgrades) ? parsed.vocabUpgrades.slice(0, 6) : [],
      modelImprovedVersion: String(parsed.modelImprovedVersion || ''),
      uiLang,
    });
  } catch (err: any) {
    console.error('IELTS grade-writing error:', err?.message || err);
    res.status(502).json({ code: 'IELTS_GRADING_UNAVAILABLE', error: 'Writing evaluator unavailable.' });
  }
});

// 11. IELTS Speaking Live Voice Turn & Examiner Assessment (Parts 1, 2, 3)
const FILLER_PATTERNS = [
  { label: 'um', regex: /\bum+\b/gi },
  { label: 'uh', regex: /\buh+\b/gi },
  { label: 'er', regex: /\ber+\b/gi },
  { label: 'like', regex: /\blike\b/gi },
  { label: 'you know', regex: /\byou know\b/gi },
  { label: 'actually', regex: /\bactually\b/gi },
  { label: 'basically', regex: /\bbasically\b/gi },
  { label: 'well', regex: /\bwell\b/gi },
];

function detectFillerWords(transcript: string): string[] {
  const found: string[] = [];
  for (const fp of FILLER_PATTERNS) {
    const matches = transcript.match(fp.regex);
    if (matches && matches.length > 0) {
      found.push(`${fp.label} (${matches.length}×)`);
    }
  }
  return found;
}

app.post('/api/ielts/speaking-turn', async (req, res) => {
  try {
    const {
      part = 'part1',
      topic = 'General',
      promptText = '',
      messages = [],
      audioBase64 = '',
      mimeType = 'audio/webm',
      durationSeconds = 0,
      requestAudio = true,
      voiceName = 'Kore',
      uiLang = 'ku',
      userTranscript = '',
    } = req.body || {};

    let transcript = String(userTranscript || '').trim();
    const hasAudio = Boolean(audioBase64 && typeof audioBase64 === 'string' && audioBase64.length > 350);
    if (hasAudio) {
      const heard = await transcribeAudio(audioBase64, mimeType, 'en');
      if (!heard || heard === '[SILENT]') {
        return res.status(422).json({
          code: 'NO_SPEECH_DETECTED',
          error: 'No clear speech detected. Please speak closer to your microphone and try again.',
        });
      }
      transcript = heard.trim();
    }

    const isTyped = !hasAudio;

    if (!transcript || transcript.length < 2) {
      return res.status(400).json({ code: 'SPEECH_REQUIRED', error: 'Please record your answer or type a reply.' });
    }

    const safeDuration = Math.max(1, Math.min(600, Number(durationSeconds) || Math.max(4, Math.round(countWords(transcript) / 2))));
    const wordTotal = countWords(transcript);
    const paceWpm = Math.round((wordTotal / safeDuration) * 60);
    const fillerWordsFound = detectFillerWords(transcript);

    const historyText = Array.isArray(messages)
      ? messages
          .slice(-6)
          .map((m: any) => `${m.role === 'assistant' ? 'Examiner' : 'Candidate'}: ${String(m.content || '').slice(0, 400)}`)
          .join('\n')
      : '';

    const evalPrompt = `You are a friendly, rigorous IELTS Speaking examiner and coach for ZIMAN SAZ.
Speaking Part: ${String(part).toUpperCase()}
Mode: ${isTyped ? 'TYPED TEXT (pronunciation cannot be assessed — set pronunciation to 0)' : 'VOICE AUDIO (assess all 4 criteria)'}
Topic: ${String(topic).slice(0, 120)}
Current Question / Cue Card: ${String(promptText).slice(0, 800)}
Recent conversation:
${historyText || '(Start of turn)'}

Latest Candidate Response (${wordTotal} words${isTyped ? '' : `, ~${paceWpm} WPM, duration ${safeDuration}s`}):
"${transcript}"
Detected filler words: ${fillerWordsFound.length > 0 ? fillerWordsFound.join(', ') : 'none'}

Tasks:
1. Respond naturally as an IELTS examiner in 1–2 spoken sentences and ALWAYS end with a clear follow-up question appropriate for ${String(part).toUpperCase()}.
2. Score honestly as a practice estimate in half-band steps (1.0 to 9.0):
   - fluencyCoherence (coherence, idea flow, completeness)
   - lexicalResource
   - grammaticalRange
   - pronunciation (${isTyped ? 'MUST be 0 because this answer was typed, not spoken' : 'realistic estimate 1.0–9.0'})
3. Provide pauseNotes: short observation on ${isTyped ? 'sentence flow, linking words, and filler words (note that pacing/WPM requires voice recording)' : `pacing (~${paceWpm} WPM; ideal is 120–155 WPM), hesitation, and filler words`}.
4. Provide summary (2 concise sentences) in en, ku (Sorani Arabic script ONLY), badini (Badini Arabic script ONLY, distinct from Sorani), and ar (Modern Standard Arabic).
5. Provide 1 to 3 specific corrections (original phrase from response, improved natural version, explanation in en/ku/badini/ar).

This is a practice estimate only, not an official IELTS test result. Return strictly valid JSON.`;

    const multiLangTextSchema = {
      type: Type.OBJECT,
      properties: {
        en: { type: Type.STRING },
        ku: { type: Type.STRING },
        badini: { type: Type.STRING },
        ar: { type: Type.STRING },
      },
      required: ['en', 'ku', 'badini', 'ar'],
    };

    let parsed: Record<string, any> | null = null;
    for (const modelName of ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: modelName,
            contents: evalPrompt,
            config: {
              responseMimeType: 'application/json',
              ...(modelName === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  examinerReply: { type: Type.STRING },
                  criteria: {
                    type: Type.OBJECT,
                    properties: {
                      fluencyCoherence: { type: Type.NUMBER },
                      lexicalResource: { type: Type.NUMBER },
                      grammaticalRange: { type: Type.NUMBER },
                      pronunciation: { type: Type.NUMBER },
                    },
                    required: ['fluencyCoherence', 'lexicalResource', 'grammaticalRange', 'pronunciation'],
                  },
                  pauseNotes: { type: Type.STRING },
                  summary: multiLangTextSchema,
                  corrections: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        original: { type: Type.STRING },
                        improved: { type: Type.STRING },
                        explanation: multiLangTextSchema,
                      },
                      required: ['original', 'improved', 'explanation'],
                    },
                  },
                },
                required: ['examinerReply', 'criteria', 'pauseNotes', 'summary', 'corrections'],
              },
            },
          }),
          15000,
          `IELTS_SPEAK_${modelName}`
        );
        const candidate = parseSafeJson(response.text);
        if (candidate?.examinerReply && candidate?.criteria) {
          parsed = candidate;
          break;
        }
      } catch (err: any) {
        console.warn(`IELTS speaking-turn ${modelName} warning:`, err?.message || err);
      }
    }

    if (!parsed) {
      return res.status(502).json({ code: 'IELTS_SPEAKING_UNAVAILABLE', error: 'Speaking examiner temporarily unavailable. Please try again.' });
    }

    const criteria = {
      fluencyCoherence: Math.max(1, snapHalfBand(parsed.criteria.fluencyCoherence)),
      lexicalResource: Math.max(1, snapHalfBand(parsed.criteria.lexicalResource)),
      grammaticalRange: Math.max(1, snapHalfBand(parsed.criteria.grammaticalRange)),
      pronunciation: isTyped ? 0 : Math.max(1, snapHalfBand(parsed.criteria.pronunciation)),
    };
    const overallBand = isTyped
      ? snapHalfBand(
          (criteria.fluencyCoherence + criteria.lexicalResource + criteria.grammaticalRange) / 3
        )
      : snapHalfBand(
          (criteria.fluencyCoherence +
            criteria.lexicalResource +
            criteria.grammaticalRange +
            criteria.pronunciation) /
            4
        );

    const examinerReply = String(parsed.examinerReply || 'Thank you. Could you expand on that idea with an example?');
    let replyAudio: string | null = null;
    if (requestAudio && examinerReply) {
      try {
        replyAudio = await withTimeout(
          synthesizeSpeech(examinerReply, voiceName, 'en', 1.0),
          7000,
          'IELTS_SPEAK_TTS'
        );
      } catch {
        replyAudio = null;
      }
    }

    res.json({
      transcript,
      examinerReply,
      audioBase64: replyAudio,
      isTyped,
      overallBand,
      criteria,
      paceWpm: isTyped ? 0 : paceWpm,
      durationSeconds: isTyped ? 0 : safeDuration,
      fillerWordsFound,
      pauseNotes: String(parsed.pauseNotes || ''),
      summary: {
        en: String(parsed.summary?.en || ''),
        ku: String(parsed.summary?.ku || parsed.summary?.en || ''),
        badini: String(parsed.summary?.badini || parsed.summary?.ku || parsed.summary?.en || ''),
        ar: String(parsed.summary?.ar || parsed.summary?.en || ''),
      },
      corrections: Array.isArray(parsed.corrections) ? parsed.corrections.slice(0, 4) : [],
      uiLang,
    });
  } catch (err: any) {
    console.error('IELTS speaking-turn error:', err?.message || err);
    res.status(502).json({ code: 'IELTS_SPEAKING_UNAVAILABLE', error: err?.message || 'Speaking examiner unavailable.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      plugins: [
        {
          name: 'disable-vite-hmr-websocket',
          apply: 'serve',
          transform(code, id) {
            const cleanId = id.split('?')[0];
            if (
              cleanId.endsWith('/vite/dist/client/client.mjs') ||
              cleanId.endsWith('\\vite\\dist\\client\\client.mjs')
            ) {
              return code.replace(
                /createConnection:\s*\(\)\s*=>\s*new WebSocket\([^)]*\)/g,
                'createConnection: () => ({ OPEN: 1, readyState: 1, addEventListener() {}, removeEventListener() {}, send() {}, close() {} })'
              );
            }
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ZIMAN SAZ server running on http://localhost:${port}`);
  });
}

startServer();
