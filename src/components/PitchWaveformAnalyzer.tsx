import React, { useEffect, useRef, useState, useMemo } from 'react';
import { UILanguage, TargetLanguage } from '../types';
import { Activity, Waves, Sparkles, Volume2, RotateCcw, Gauge, Radio } from 'lucide-react';

interface PitchWaveformAnalyzerProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  targetPhrase: string;
  isRecording: boolean;
  isPlayingNative: boolean;
  getTimeDomainData: () => Float32Array | null;
  getFrequencyData: () => Uint8Array | null;
  getSampleRate: () => number;
  onWordClick?: (word: string) => void;
}

interface WordStressPoint {
  word: string;
  cleanWord: string;
  stressLevel: 'primary' | 'secondary' | 'unstressed';
  targetNormPitch: number; // 0.15 to 0.85
  intonationArrow: '↗' | '→' | '↘';
}

/**
 * Autocorrelation pitch detector (McLeod / YIN-lite parabolic interpolation)
 * Extracts Fundamental Frequency (F0 in Hz) and RMS amplitude from Web Audio Float32 time-domain samples.
 */
function detectPitchAndRms(
  buf: Float32Array,
  sampleRate: number
): { pitchHz: number | null; rms: number } {
  const size = buf.length;
  let sumSquares = 0;
  for (let i = 0; i < size; i++) {
    sumSquares += buf[i] * buf[i];
  }
  const rms = Math.sqrt(sumSquares / size);

  // Noise gate: ignore background silence
  if (rms < 0.012) {
    return { pitchHz: null, rms };
  }

  // Trim edges to improve autocorrelation stability
  let r1 = 0;
  let r2 = size - 1;
  const thres = 0.2;
  for (let i = 0; i < size / 2; i++) {
    if (Math.abs(buf[i]) < thres) {
      r1 = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i++) {
    if (Math.abs(buf[size - i]) < thres) {
      r2 = size - i;
      break;
    }
  }

  const trimmed = buf.slice(r1, r2);
  const newSize = trimmed.length;
  if (newSize < 64) {
    return { pitchHz: null, rms };
  }

  // Restrict lag search to human vocal fundamental frequency range (75 Hz to 450 Hz)
  const minLag = Math.max(16, Math.floor(sampleRate / 450));
  const maxLag = Math.min(newSize - 2, Math.floor(sampleRate / 75));

  if (minLag >= maxLag) {
    return { pitchHz: null, rms };
  }

  const c = new Float32Array(maxLag + 2);
  for (let lag = 0; lag <= maxLag + 1; lag++) {
    let sum = 0;
    const limit = newSize - lag;
    for (let j = 0; j < limit; j++) {
      sum += trimmed[j] * trimmed[j + lag];
    }
    c[lag] = sum;
  }

  // Find first dip then highest peak in human vocal lag window
  let d = minLag;
  while (d < maxLag && c[d] > c[d + 1]) {
    d++;
  }

  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i <= maxLag; i++) {
    if (c[i] > maxVal) {
      maxVal = c[i];
      maxPos = i;
    }
  }

  if (maxPos <= 0 || c[0] === 0 || maxVal / c[0] < 0.25) {
    return { pitchHz: null, rms };
  }

  // Parabolic interpolation for sub-sample frequency precision
  const x1 = c[maxPos - 1] ?? maxVal;
  const x2 = c[maxPos];
  const x3 = c[maxPos + 1] ?? maxVal;
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  const refinedLag = a ? maxPos - b / (2 * a) : maxPos;

  const pitchHz = sampleRate / refinedLag;
  if (pitchHz < 70 || pitchHz > 460 || !Number.isFinite(pitchHz)) {
    return { pitchHz: null, rms };
  }

  return { pitchHz: Math.round(pitchHz), rms };
}

/**
 * Generates a realistic Native Speaker Intonation Contour & Word Stress Map for a target phrase.
 */
function buildNativePattern(phrase: string): {
  curvePoints: number[];
  wordStressPoints: WordStressPoint[];
  isQuestion: boolean;
} {
  const trimmed = phrase.trim();
  const isQuestion = /[?؟]$/.test(trimmed);
  const isExclamation = /[!]$/.test(trimmed);

  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  const functionWords = new Set([
    'the', 'a', 'an', 'to', 'in', 'on', 'at', 'of', 'for', 'and', 'or', 'is', 'are', 'was', 'were',
    'it', 'that', 'this', 'with', 'as', 'by', 'from', 'be', 'can', 'you', 'i', 'we', 'they',
    'لە', 'بۆ', 'بە', 'لەگەڵ', 'ئەم', 'ئەو', 'کە', 'و', 'یا',
    'في', 'من', 'إلى', 'على', 'عن', 'مع', 'هذا', 'هذه', 'أن', 'و',
  ]);

  const wordStressPoints: WordStressPoint[] = rawWords.map((raw, idx) => {
    const cleanWord = raw.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'«»؟،]/g, '').trim();
    const lower = cleanWord.toLowerCase();
    const isLast = idx === rawWords.length - 1;
    const isFirst = idx === 0;

    let stressLevel: 'primary' | 'secondary' | 'unstressed' = 'secondary';
    if (functionWords.has(lower) && !isFirst && !isLast) {
      stressLevel = 'unstressed';
    } else if (cleanWord.length >= 5 || isFirst || (isLast && isQuestion)) {
      stressLevel = 'primary';
    }

    // Compute natural prosodic contour height (0.2 to 0.82)
    const progress = rawWords.length > 1 ? idx / (rawWords.length - 1) : 0.5;
    let basePitch = 0.52 - progress * 0.14; // natural declarative declination

    if (stressLevel === 'primary') basePitch += 0.18;
    if (stressLevel === 'unstressed') basePitch -= 0.12;

    if (isLast) {
      if (isQuestion) {
        basePitch = 0.78; // rising question cadence
      } else if (isExclamation) {
        basePitch = 0.68;
      } else {
        basePitch = 0.32; // falling finality cadence
      }
    }

    const clamped = Math.max(0.2, Math.min(0.84, basePitch));
    let intonationArrow: '↗' | '→' | '↘' = '→';
    if (isLast && isQuestion) intonationArrow = '↗';
    else if (isLast && !isQuestion) intonationArrow = '↘';
    else if (stressLevel === 'primary') intonationArrow = '↗';

    return {
      word: raw,
      cleanWord,
      stressLevel,
      targetNormPitch: clamped,
      intonationArrow,
    };
  });

  // Interpolate 72 smooth curve points across the phrase for canvas plotting
  const totalPoints = 72;
  const curvePoints: number[] = [];

  for (let i = 0; i < totalPoints; i++) {
    const t = i / (totalPoints - 1);
    if (wordStressPoints.length === 0) {
      curvePoints.push(0.5);
      continue;
    }
    if (wordStressPoints.length === 1) {
      const p = wordStressPoints[0].targetNormPitch;
      curvePoints.push(p + Math.sin(t * Math.PI) * 0.12);
      continue;
    }

    const scaled = t * (wordStressPoints.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const p1 = wordStressPoints[idx].targetNormPitch;
    const p2 = wordStressPoints[Math.min(wordStressPoints.length - 1, idx + 1)].targetNormPitch;
    // Cosine interpolation for natural vocal glissando
    const mu = (1 - Math.cos(frac * Math.PI)) / 2;
    const interp = p1 * (1 - mu) + p2 * mu;
    curvePoints.push(interp);
  }

  return { curvePoints, wordStressPoints, isQuestion };
}

export const PitchWaveformAnalyzer: React.FC<PitchWaveformAnalyzerProps> = ({
  uiLang,
  targetLang,
  targetPhrase,
  isRecording,
  isPlayingNative,
  getTimeDomainData,
  getFrequencyData,
  getSampleRate,
  onWordClick,
}) => {
  const isKu = uiLang === 'ku';
  const isAr = uiLang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<'dual' | 'pitch' | 'waveform'>('dual');
  const [livePitchHz, setLivePitchHz] = useState<number | null>(null);
  const [liveRmsDb, setLiveRmsDb] = useState<number>(-60);
  const [patternMatchPct, setPatternMatchPct] = useState<number | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);

  // Store user's recorded normalized pitch trail (72 slots across the sentence)
  const userPitchTrailRef = useRef<Array<number | null>>(new Array(72).fill(null));
  const writeCursorRef = useRef<number>(0);
  const baselinePitchHzRef = useRef<number>(165); // Adaptive speaker F0 center

  const nativePattern = useMemo(() => buildNativePattern(targetPhrase), [targetPhrase]);

  // Reset user pitch trail when phrase changes
  useEffect(() => {
    userPitchTrailRef.current = new Array(72).fill(null);
    writeCursorRef.current = 0;
    setPatternMatchPct(null);
    setLivePitchHz(null);
    setActiveWordIdx(null);
  }, [targetPhrase]);

  // Reset trail at start of new recording
  useEffect(() => {
    if (isRecording) {
      userPitchTrailRef.current = new Array(72).fill(null);
      writeCursorRef.current = 0;
      setPatternMatchPct(null);
    } else {
      setLivePitchHz(null);
      setLiveRmsDb(-60);
      if (!isPlayingNative) {
        setActiveWordIdx(null);
      }
    }
  }, [isRecording, isPlayingNative]);

  const handleClearTrail = () => {
    userPitchTrailRef.current = new Array(72).fill(null);
    writeCursorRef.current = 0;
    setPatternMatchPct(null);
    setLivePitchHz(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let idlePhase = 0;
    let nativePlayCursor = 0;
    let lastSampleTick = performance.now();

    const render = (now: number) => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Subtle acoustic lab coordinate grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
      ctx.lineWidth = 1;
      for (let row = 1; row < 4; row++) {
        const y = (height / 4) * row;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      const wordCount = Math.max(1, nativePattern.wordStressPoints.length);
      for (let col = 1; col < wordCount; col++) {
        const x = (width / wordCount) * col;
        ctx.beginPath();
        ctx.setLineDash([3, 4]);
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const timeData = isRecording ? getTimeDomainData() : null;
      const freqData = isRecording ? getFrequencyData() : null;
      const sampleRate = getSampleRate();

      // 1. Process live microphone pitch & RMS when recording
      if (isRecording && timeData && timeData.length > 0) {
        const { pitchHz, rms } = detectPitchAndRms(timeData, sampleRate);
        const db = rms > 0.0001 ? Math.max(-60, Math.min(0, Math.round(20 * Math.log10(rms)))) : -60;
        setLiveRmsDb(db);

        if (pitchHz !== null) {
          setLivePitchHz(pitchHz);
          // Smoothly adapt speaker's personal fundamental frequency center (male ~120Hz, female ~210Hz)
          baselinePitchHzRef.current = baselinePitchHzRef.current * 0.96 + pitchHz * 0.04;

          // Normalize user pitch around their personal vocal center into [0.15, 0.88]
          const semitoneRatio = Math.log2(pitchHz / Math.max(85, baselinePitchHzRef.current));
          const normPitch = Math.max(0.15, Math.min(0.88, 0.5 + semitoneRatio * 0.42));

          // Advance contour cursor every ~55ms of voiced speech
          if (now - lastSampleTick > 55) {
            lastSampleTick = now;
            const slot = writeCursorRef.current % 72;
            const prevVal = userPitchTrailRef.current[slot - 1] ?? normPitch;
            const smoothed = prevVal * 0.45 + normPitch * 0.55;
            userPitchTrailRef.current[slot] = smoothed;
            writeCursorRef.current = (writeCursorRef.current + 1) % 72;

            // Highlight active word corresponding to current progress
            const currentWordIndex = Math.min(
              wordCount - 1,
              Math.floor((slot / 72) * wordCount)
            );
            setActiveWordIdx(currentWordIndex);

            // Compute live pattern similarity score against native contour
            let sumScore = 0;
            let validPoints = 0;
            for (let i = 0; i < 72; i++) {
              const u = userPitchTrailRef.current[i];
              if (u !== null) {
                const target = nativePattern.curvePoints[i];
                const diff = Math.abs(u - target);
                const pointScore = Math.max(0, 100 - diff * 175);
                sumScore += pointScore;
                validPoints++;
              }
            }
            if (validPoints >= 3) {
              setPatternMatchPct(Math.round(sumScore / validPoints));
            }
          }
        }
      } else if (isPlayingNative) {
        nativePlayCursor = (nativePlayCursor + 0.45) % 72;
        const currentWordIndex = Math.min(
          wordCount - 1,
          Math.floor((nativePlayCursor / 72) * wordCount)
        );
        setActiveWordIdx(currentWordIndex);
      }

      // 2. Render Waveform Layer (Bottom or Full depending on viewMode)
      if (viewMode === 'dual' || viewMode === 'waveform') {
        const waveCenterY = viewMode === 'dual' ? height * 0.76 : height * 0.5;
        const waveAmpScale = viewMode === 'dual' ? height * 0.22 : height * 0.42;

        // Frequency spectrum harmonic bars in background
        if (isRecording && freqData && freqData.length > 0) {
          const bars = 48;
          const barW = width / bars;
          for (let i = 0; i < bars; i++) {
            const bin = Math.floor((i / bars) * (freqData.length * 0.35));
            const mag = (freqData[bin] || 0) / 255;
            const barH = Math.max(2, mag * waveAmpScale * 1.4);
            ctx.fillStyle = 'rgba(6, 182, 212, 0.16)';
            ctx.fillRect(
              i * barW + 1,
              waveCenterY - barH / 2,
              Math.max(1, barW - 2),
              barH
            );
          }
        }

        // Time-domain oscilloscope waveform
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isRecording
          ? '#22d3ee' // Cyan live oscilloscope
          : isPlayingNative
          ? '#10b981' // Emerald native playback wave
          : 'rgba(100, 116, 139, 0.35)';

        if (isRecording && timeData && timeData.length > 0) {
          const sliceWidth = width / timeData.length;
          let x = 0;
          for (let i = 0; i < timeData.length; i++) {
            const sample = Math.max(-1, Math.min(1, timeData[i] * 2.2));
            const y = waveCenterY + sample * waveAmpScale;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
          }
        } else if (isPlayingNative) {
          for (let x = 0; x < width; x += 3) {
            const env = Math.sin((x / width) * Math.PI);
            const y =
              waveCenterY +
              Math.sin(x * 0.06 + idlePhase * 3) *
                Math.cos(x * 0.02 - idlePhase) *
                (waveAmpScale * 0.65 * env);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        } else {
          for (let x = 0; x < width; x += 4) {
            const y = waveCenterY + Math.sin(x * 0.025 + idlePhase) * 2.5;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      // 3. Render Native Target Intonation Curve & User Live Pitch Trail
      if (viewMode === 'dual' || viewMode === 'pitch') {
        const pitchTop = 14;
        const pitchBottom = viewMode === 'dual' ? height * 0.58 : height - 16;
        const pitchSpan = pitchBottom - pitchTop;

        const pts = nativePattern.curvePoints;
        const stepX = width / (pts.length - 1);

        // Draw Native Target Tolerance Corridor (soft emerald band)
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = i * stepX;
          const y = pitchBottom - pts[i] * pitchSpan - 12;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          const x = i * stepX;
          const y = pitchBottom - pts[i] * pitchSpan + 12;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
        ctx.fill();

        // Draw Native Reference Intonation Line (dashed emerald/cyan)
        ctx.beginPath();
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
        for (let i = 0; i < pts.length; i++) {
          const x = i * stepX;
          const y = pitchBottom - pts[i] * pitchSpan;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw Native Playback Guide Dot when listening to tutor
        if (isPlayingNative) {
          const idx = Math.min(pts.length - 1, Math.floor(nativePlayCursor));
          const gx = idx * stepX;
          const gy = pitchBottom - pts[idx] * pitchSpan;
          ctx.beginPath();
          ctx.arc(gx, gy, 6, 0, Math.PI * 2);
          ctx.fillStyle = '#34d399';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
        }

        // Draw User's Recorded / Live Pitch Contour Trail
        const userTrail = userPitchTrailRef.current;
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < userTrail.length; i++) {
          const prev = userTrail[i - 1];
          const curr = userTrail[i];
          if (prev !== null && curr !== null) {
            const x1 = (i - 1) * stepX;
            const y1 = pitchBottom - prev * pitchSpan;
            const x2 = i * stepX;
            const y2 = pitchBottom - curr * pitchSpan;

            const deviation = Math.abs(curr - pts[i]);
            ctx.beginPath();
            ctx.strokeStyle =
              deviation < 0.14
                ? '#10b981' // Emerald: closely matches native pattern
                : deviation < 0.26
                ? '#06b6d4' // Cyan: near native pattern
                : '#f59e0b'; // Amber: pitch drift
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }

        // Draw glowing head on latest user pitch sample
        const headIdx = (writeCursorRef.current - 1 + 72) % 72;
        const headVal = userTrail[headIdx];
        if (headVal !== null && isRecording) {
          const hx = headIdx * stepX;
          const hy = pitchBottom - headVal * pitchSpan;
          ctx.beginPath();
          ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = '#22d3ee';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#0f172a';
          ctx.stroke();
        }
      }

      idlePhase += 0.04;
      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRecording, isPlayingNative, viewMode, nativePattern, getTimeDomainData, getFrequencyData, getSampleRate]);

  const hasRecordedTrail = userPitchTrailRef.current.some((v) => v !== null);

  return (
    <div className="rounded-2xl bg-slate-950/90 border border-slate-800/90 p-4 space-y-3.5 shadow-inner">
      {/* Top Telemetry Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
              isRecording
                ? 'bg-red-500/15 border-red-500/40 text-red-400 animate-pulse'
                : isPlayingNative
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
            }`}
          >
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white">
                {isAr
                  ? 'مختبر الموجات الصوتية ونبرة الصوت المباشر (Web Audio)'
                  : isKu
                  ? 'تاقیگەی شەپۆلی دەنگ و شیکاریی ئاواز (Pitch & Waveform)'
                  : 'Real-Time Waveform & Native Pitch Analyzer'}
              </h4>
              {isRecording && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/40 text-[10px] font-bold text-red-300">
                  <Radio className="w-2.5 h-2.5 animate-ping" />
                  LIVE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {isAr
                ? 'طابق خط نبرتك الصوتي الحي مع المنحنى الأخضر المتقطع للمتحدث الأصلي'
                : isKu
                ? 'هێڵی بەرزی و نزمی دەنگت هاوتا بکە لەگەڵ هێڵە سەوزە پچڕاوەکەی زمانی دایک'
                : 'Align your live vocal pitch trail with the dashed emerald native intonation curve'}
            </p>
          </div>
        </div>

        {/* Display Mode Controls */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-[11px]">
          <button
            type="button"
            onClick={() => setViewMode('dual')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              viewMode === 'dual'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isKu ? 'هەردووک' : isAr ? 'مزدوج' : 'Dual Lab'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pitch')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              viewMode === 'pitch'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isKu ? 'ئاواز (Pitch)' : isAr ? 'النبرة' : 'Pitch Curve'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('waveform')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              viewMode === 'waveform'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isKu ? 'شەپۆل' : isAr ? 'الموجة' : 'Waveform'}
          </button>
          {hasRecordedTrail && !isRecording && (
            <button
              type="button"
              onClick={handleClearTrail}
              className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={isKu ? 'سڕینەوەی هێڵکاری' : isAr ? 'مسح المنحنى' : 'Reset Pitch Trail'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Real-Time Acoustic Telemetry Metrics Strip */}
      <div className="grid grid-cols-3 gap-2">
        {/* Metric 1: Fundamental Pitch (F0 Hz) */}
        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block">
              {isKu ? 'فرێکوێنسی دەنگ (F0)' : isAr ? 'تردد الصوت (F0)' : 'Vocal Pitch (F0)'}
            </span>
            <span className="text-sm sm:text-base font-black font-mono text-cyan-300 tabular-nums">
              {livePitchHz ? `${livePitchHz} Hz` : isRecording ? '... Hz' : '— Hz'}
            </span>
          </div>
          <Waves className="w-4 h-4 text-cyan-400/70 shrink-0" />
        </div>

        {/* Metric 2: Native Intonation Match % */}
        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block">
              {isKu ? 'هاوتابوونی ئاواز' : isAr ? 'تطابق النبرة الأصلية' : 'Native Pattern Match'}
            </span>
            <span
              className={`text-sm sm:text-base font-black font-mono tabular-nums ${
                patternMatchPct !== null && patternMatchPct >= 80
                  ? 'text-emerald-400'
                  : patternMatchPct !== null && patternMatchPct >= 60
                  ? 'text-cyan-300'
                  : patternMatchPct !== null
                  ? 'text-amber-400'
                  : 'text-slate-400'
              }`}
            >
              {patternMatchPct !== null ? `${patternMatchPct}%` : '— %'}
            </span>
          </div>
          <Sparkles className="w-4 h-4 text-emerald-400/70 shrink-0" />
        </div>

        {/* Metric 3: Acoustic Volume / Cadence Type */}
        <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block">
              {isKu ? 'ئاستی هێزی دەنگ' : isAr ? 'قوة الصوت والنغمة' : 'Signal & Cadence'}
            </span>
            <span className="text-xs sm:text-sm font-bold font-mono text-slate-200 tabular-nums">
              {isRecording
                ? `${liveRmsDb} dB`
                : nativePattern.isQuestion
                ? isKu
                  ? 'پرسیاری ↗'
                  : isAr
                  ? 'استفهام ↗'
                  : 'Rising ↗'
                : isKu
                ? 'هەواڵی ↘'
                : isAr
                ? 'خبري ↘'
                : 'Falling ↘'}
            </span>
          </div>
          <Gauge className="w-4 h-4 text-amber-400/70 shrink-0" />
        </div>
      </div>

      {/* Interactive Dual-Layer Canvas */}
      <div className="relative w-full h-36 sm:h-40 rounded-xl bg-slate-950 border border-slate-800/90 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={640}
          height={160}
          className="w-full h-full block"
        />

        {/* Legend Overlay */}
        <div className="absolute top-2 left-2.5 flex flex-wrap items-center gap-3 text-[10px] font-medium pointer-events-none">
          <span className="inline-flex items-center gap-1.5 text-emerald-300/90">
            <span className="w-3 h-0.5 border-b-2 border-dashed border-emerald-400 inline-block" />
            {isKu ? 'ئاوازی نموونەیی (Native)' : isAr ? 'نبرة المتحدث الأصلي' : 'Native Target Pitch'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-cyan-300/90">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
            {isKu ? 'دەنگی تۆ (Your Pitch)' : isAr ? 'نبرة صوتك' : 'Your Live Pitch'}
          </span>
        </div>

        {viewMode === 'dual' && (
          <div className="absolute bottom-1.5 left-2.5 text-[9px] font-mono text-slate-500 pointer-events-none uppercase tracking-wider">
            OSCILLOSCOPE WAVEFORM + FFT HARMONICS
          </div>
        )}
      </div>

      {/* Native Word Stress & Intonation Pattern Strip */}
      {nativePattern.wordStressPoints.length > 0 && (
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>
              {isKu
                ? 'نەخشەی هێزی بڕگە و ئاوازی وشەکان (کرتە لە هەر وشەیەک بکە بۆ بیستنی):'
                : isAr
                ? 'خريطة النبر المقطعي وتنغيم الكلمات (انقر على أي كلمة للاستماع):'
                : 'Native Stress & Intonation Pattern (click any word to audition):'}
            </span>
            <span className="font-mono text-emerald-400/90">
              {isKu ? 'ˈ هێزی سەرەکی' : isAr ? 'ˈ نبر قوي' : 'ˈ Primary Stress'}
            </span>
          </div>

          <div
            dir={targetLang === 'en' ? 'ltr' : 'rtl'}
            className="flex flex-wrap items-center gap-1.5"
          >
            {nativePattern.wordStressPoints.map((wp, idx) => {
              const isCurrent = activeWordIdx === idx;
              const isPrimary = wp.stressLevel === 'primary';
              const isUnstressed = wp.stressLevel === 'unstressed';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onWordClick && onWordClick(wp.cleanWord)}
                  className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-black scale-105 shadow-sm shadow-emerald-500/30'
                      : isPrimary
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200 font-bold hover:border-emerald-400'
                      : isUnstressed
                      ? 'bg-slate-900/50 border-slate-800/70 text-slate-400 font-normal hover:text-slate-200'
                      : 'bg-slate-900 border-slate-800 text-slate-200 font-semibold hover:border-slate-700'
                  }`}
                >
                  {isPrimary && (
                    <span className={isCurrent ? 'text-slate-950 font-mono' : 'text-emerald-400 font-mono'}>
                      ˈ
                    </span>
                  )}
                  <span>{wp.word}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      isCurrent ? 'text-slate-900' : 'text-cyan-400/80'
                    }`}
                  >
                    {wp.intonationArrow}
                  </span>
                  <Volume2 className="w-3 h-3 opacity-0 group-hover:opacity-80 transition-opacity" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
