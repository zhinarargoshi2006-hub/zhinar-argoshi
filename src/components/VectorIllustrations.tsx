import React from 'react';
import type { DictionaryEntry } from '../types/index.ts';

/**
 * Exact 1-to-1 dictionary ID -> illustration key map.
 * Abstract words and concepts intentionally return null rather than showing misleading icons.
 */
export const EXACT_ILLUSTRATION_BY_ID: Record<string, string> = {
  // Sky, Nature & Weather
  w_sun: 'sun',
  w_dawn_horizon: 'sunrise',
  w_sunset: 'sunset',
  w_moon: 'moon',
  w_moonlight: 'moon',
  w_star: 'star',
  w_starlight: 'stars',
  w_cloud: 'cloud',
  w_rain: 'rain',
  w_snow: 'snow',
  w_rainbow: 'rainbow',
  w_mountain: 'mountain',
  w_summit: 'mountain',
  w_tree: 'tree',
  w_forest: 'tree',
  w_flower: 'flower',
  w_leaf: 'leaf',
  w_fire: 'fire',
  w_earth: 'earth',
  w_planet: 'earth',
  w_water: 'water',
  w_hydration: 'water',
  w_river: 'water',
  w_sea: 'water',
  w_lake: 'water',
  w_waterfall: 'water',

  // Food & Drink
  w_apple: 'apple',
  w_banana: 'banana',
  w_orange: 'orange',
  w_grape: 'grape',
  w_lemon: 'lemon',
  w_strawberry: 'strawberry',
  w_watermelon: 'watermelon',
  w_tomato: 'tomato',
  w_carrot: 'carrot',
  w_bread: 'bread',
  w_breakfast_toast: 'bread',
  w_egg: 'egg',
  w_cheese: 'cheese',
  w_milk: 'milk',
  w_coffee: 'coffee',
  w_tea: 'tea',
  w_cup: 'cup',
  w_bottle: 'bottle',
  w_honey: 'honey',
  w_fish: 'fish',
  w_meat: 'meat',

  // Animals
  w_bird: 'bird',
  w_eagle: 'bird',
  w_cat: 'cat',
  w_dog: 'dog',
  w_horse: 'horse',
  w_sheep: 'sheep',
  w_cow: 'cow',
  w_rabbit: 'rabbit',
  w_turtle: 'turtle',
  w_butterfly: 'butterfly',
  w_bee: 'bee',
  w_lion: 'lion',
  w_dolphin: 'dolphin',
  w_whale: 'dolphin',

  // Home, Clothing & Everyday Objects
  w_house: 'home',
  w_home: 'home',
  w_door: 'door',
  w_window: 'window',
  w_bed: 'bed',
  w_chair: 'chair',
  w_table: 'table',
  w_key: 'key',
  w_clock: 'clock',
  w_time: 'clock',
  w_hour: 'clock',
  w_watch: 'watch',
  w_lamp: 'lamp',
  w_candle: 'candle',
  w_mirror: 'mirror',
  w_umbrella: 'umbrella',
  w_bag: 'bag',
  w_suitcase: 'bag',
  w_shirt: 'shirt',
  w_clothes: 'shirt',
  w_shoes: 'shoes',
  w_hat: 'hat',
  w_glasses: 'glasses',
  w_gift: 'gift',
  w_bell: 'bell',

  // School, Reading & Tech
  w_book: 'book',
  w_notebook: 'book',
  w_dictionary: 'book',
  w_library: 'book',
  w_pen: 'pen',
  w_pencil: 'pencil',
  w_phone: 'phone',
  w_smartphone: 'phone',
  w_computer: 'computer',
  w_laptop: 'computer',
  w_tablet: 'tablet',
  w_camera: 'camera',
  w_photo: 'camera',
  w_headphones: 'headphones',
  w_microphone: 'microphone',
  w_battery: 'battery',
  w_envelope: 'envelope',
  w_letter: 'envelope',
  w_newspaper: 'newspaper',
  w_scissors: 'scissors',
  w_microscope: 'microscope',
  w_horizon_telescope: 'telescope',
  w_music: 'music',
  w_song: 'music',

  // Travel & Places
  w_car: 'car',
  w_taxi: 'car',
  w_bus: 'bus',
  w_airplane: 'airplane',
  w_flight: 'airplane',
  w_train: 'train',
  w_metro: 'train',
  w_bicycle: 'bicycle',
  w_ship: 'ship',
  w_ferry: 'ship',
  w_map: 'map',
  w_compass: 'compass',
  w_ticket: 'ticket',
  w_passport: 'passport',
  w_flag: 'flag',
  w_bridge: 'bridge',
  w_hospital: 'hospital',
  w_clinic: 'hospital',
  w_ambulance: 'hospital',
  w_medicine: 'medicine',

  // Body & Expressions
  w_heart: 'heart',
  w_love: 'heart',
  w_eye: 'eye',
  w_ear: 'ear',
  w_hand: 'hand',
  w_mouth: 'mouth',
  w_smile: 'smile',
  w_happy: 'smile',
  w_sad: 'sad',
  w_cry: 'sad',

  // Colors & Shapes
  w_red: 'color_red',
  w_blue: 'color_blue',
  w_green: 'color_green',
  w_yellow: 'color_yellow',
  w_white: 'color_white',
  w_black: 'color_black',
  w_circle: 'circle',
  w_triangle: 'triangle',
  w_square: 'square',

  // Numbers
  w_zero: 'num_0',
  w_one: 'num_1',
  w_two: 'num_2',
  w_three: 'num_3',
  w_four: 'num_4',
  w_five: 'num_5',
  w_six: 'num_6',
  w_seven: 'num_7',
  w_eight: 'num_8',
  w_nine: 'num_9',
  w_ten: 'num_10',
  w_hundred: 'num_100',
  w_thousand: 'num_1000',
};

export function getExactIllustrationKind(entryOrId: DictionaryEntry | string): string | null {
  const id = typeof entryOrId === 'string' ? entryOrId : entryOrId.id;
  return EXACT_ILLUSTRATION_BY_ID[id] || null;
}

export const IllustrationOrWordBadge: React.FC<{
  entry: DictionaryEntry;
  targetWord: string;
  size?: number;
  className?: string;
}> = ({ entry, targetWord, size = 52, className = '' }) => {
  const exactKind = getExactIllustrationKind(entry);
  if (exactKind) {
    return <VectorIllustration kind={exactKind} size={size} className={className} />;
  }

  const firstGrapheme = Array.from((targetWord || entry.translations.en || '?').trim())[0] || '?';
  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] dark:from-[#0B132B] dark:to-[#1E3A8A] border border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <span className="text-lg font-black leading-none text-[#FFD100]">{firstGrapheme}</span>
      <span className="text-[9px] font-bold text-emerald-300 mt-0.5 uppercase tracking-wide">
        {entry.cefr}
      </span>
    </div>
  );
};

export const VectorIllustration: React.FC<{
  kind: string;
  size?: number;
  className?: string;
}> = ({ kind, size = 72, className = '' }) => {
  const s = size;

  // Color Swatches
  if (kind.startsWith('color_')) {
    const colorMap: Record<string, string> = {
      color_red: '#EF4444',
      color_blue: '#2563EB',
      color_green: '#16A34A',
      color_yellow: '#FACC15',
      color_white: '#F8FAFC',
      color_black: '#0F172A',
    };
    const fill = colorMap[kind] || '#64748B';
    return (
      <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
        <circle cx="40" cy="40" r="28" fill={fill} stroke="#94A3B8" strokeWidth="3" />
        <ellipse cx="30" cy="28" rx="7" ry="4" fill="#FFFFFF" opacity="0.35" transform="rotate(-25 30 28)" />
      </svg>
    );
  }

  // Geometric Number Tiles
  if (kind.startsWith('num_')) {
    const num = kind.replace('num_', '');
    const fontSize = num.length >= 4 ? '18' : num.length >= 3 ? '22' : '30';
    return (
      <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
        <rect x="10" y="10" width="60" height="60" rx="16" fill="#0F172A" stroke="#FFD100" strokeWidth="3" />
        <text
          x="40"
          y="42"
          textAnchor="middle"
          dominantBaseline="central"
          fill="#FFD100"
          fontSize={fontSize}
          fontWeight="900"
          fontFamily="system-ui, sans-serif"
        >
          {num}
        </text>
      </svg>
    );
  }

  switch (kind) {
    case 'sun':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="18" fill="#FFD100" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="40" y1="10" x2="40" y2="18" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" transform={`rotate(${deg} 40 40)`} />
          ))}
        </svg>
      );
    case 'sunrise':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 52 A18 18 0 0 1 58 52" fill="#FFD100" />
          <line x1="10" y1="54" x2="70" y2="54" stroke="#009739" strokeWidth="5" strokeLinecap="round" />
          <line x1="40" y1="18" x2="40" y2="27" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <line x1="20" y1="28" x2="26" y2="34" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="28" x2="54" y2="34" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'sunset':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="8" y="14" width="64" height="40" rx="8" fill="#FB923C" opacity="0.3" />
          <path d="M22 52 A18 18 0 0 1 58 52" fill="#EF4444" />
          <line x1="10" y1="54" x2="70" y2="54" stroke="#0EA5E9" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M48 16 C32 16 20 28 20 42 C20 56 32 66 48 64 C38 60 34 50 36 39 C38 28 43 21 48 16 Z" fill="#FACC15" />
          <circle cx="56" cy="24" r="3" fill="#FDE047" />
        </svg>
      );
    case 'cloud':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 56 H58 C65 56 69 51 69 45 C69 39 64 35 58 35 C56 26 48 21 39 22 C31 23 25 29 24 37 C17 38 12 43 12 48 C12 53 17 56 24 56 Z" fill="#94A3B8" />
        </svg>
      );
    case 'rain':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 44 H58 C64 44 68 40 68 35 C68 30 63 26 58 26 C56 18 48 14 40 15 C32 16 27 21 25 28 C18 29 14 33 14 37 C14 41 17 44 22 44 Z" fill="#64748B" />
          <line x1="26" y1="52" x2="22" y2="64" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
          <line x1="42" y1="52" x2="38" y2="64" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
          <line x1="58" y1="52" x2="54" y2="64" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'snow':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          {[0, 60, 120].map((deg) => (
            <line key={deg} x1="40" y1="14" x2="40" y2="66" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${deg} 40 40)`} />
          ))}
          <circle cx="40" cy="40" r="6" fill="#E0F2FE" />
        </svg>
      );
    case 'mountain':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="8,66 34,20 60,66" fill="#009739" />
          <polygon points="32,66 54,28 74,66" fill="#065F46" />
          <polygon points="34,20 26,35 34,32 42,35" fill="#FFFFFF" />
          <circle cx="62" cy="18" r="8" fill="#FFD100" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="40" y1="42" x2="40" y2="70" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx="40" cy="22" r="9" fill="#F43F5E" transform={`rotate(${deg} 40 34)`} />
          ))}
          <circle cx="40" cy="34" r="8" fill="#FFD100" />
        </svg>
      );
    case 'leaf':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 60 C18 30 40 14 66 16 C64 42 48 62 18 60 Z" fill="#16A34A" />
          <line x1="16" y1="62" x2="54" y2="26" stroke="#DCFCE7" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'fire':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M42 12 C56 26 62 38 58 54 C55 64 47 68 40 68 C29 68 20 59 22 46 C23 36 31 28 36 22 C36 30 40 32 42 12 Z" fill="#F97316" />
          <path d="M41 36 C48 44 50 52 46 60 C43 64 37 64 34 59 C31 53 35 44 41 36 Z" fill="#FFD100" />
        </svg>
      );
    case 'earth':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="26" fill="#0284C7" />
          <path d="M24 28 C32 22 42 26 42 36 C36 42 28 40 24 28 Z" fill="#16A34A" />
          <path d="M46 42 C54 38 60 46 56 56 C48 60 44 52 46 42 Z" fill="#16A34A" />
        </svg>
      );
    case 'apple':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 24 C22 20 14 38 22 56 C27 67 36 68 40 65 C44 68 53 67 58 56 C66 38 58 20 40 24 Z" fill="#ED2024" />
          <path d="M40 24 Q42 14 48 12" stroke="#78350F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <ellipse cx="48" cy="18" rx="8" ry="4" fill="#009739" transform="rotate(-20 48 18)" />
          <ellipse cx="30" cy="36" rx="4" ry="8" fill="#FFFFFF" opacity="0.3" transform="rotate(-15 30 36)" />
        </svg>
      );
    case 'banana':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 54 C30 66 56 58 64 26 C66 20 60 18 58 22 C50 44 32 50 20 46 C15 45 14 50 18 54 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <rect x="60" y="18" width="5" height="6" rx="2" fill="#78350F" />
        </svg>
      );
    case 'orange':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="44" r="22" fill="#F97316" />
          <ellipse cx="45" cy="19" rx="8" ry="4" fill="#16A34A" transform="rotate(-20 45 19)" />
          <circle cx="32" cy="36" r="2" fill="#FDBA74" />
          <circle cx="44" cy="48" r="2" fill="#FDBA74" />
        </svg>
      );
    case 'grape':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="40" y1="14" x2="40" y2="24" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="30" r="8" fill="#7C3AED" />
          <circle cx="48" cy="30" r="8" fill="#7C3AED" />
          <circle cx="26" cy="44" r="8" fill="#8B5CF6" />
          <circle cx="40" cy="44" r="8" fill="#7C3AED" />
          <circle cx="54" cy="44" r="8" fill="#8B5CF6" />
          <circle cx="33" cy="57" r="8" fill="#6D28D9" />
          <circle cx="47" cy="57" r="8" fill="#6D28D9" />
          <circle cx="40" cy="67" r="7" fill="#5B21B6" />
        </svg>
      );
    case 'lemon':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="42" rx="24" ry="17" fill="#FDE047" stroke="#EAB308" strokeWidth="2" transform="rotate(-15 40 42)" />
          <ellipse cx="52" cy="22" rx="7" ry="4" fill="#16A34A" transform="rotate(-25 52 22)" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 30 C20 46 32 66 40 68 C48 66 60 46 58 30 C56 24 24 24 22 30 Z" fill="#EF4444" />
          <path d="M28 24 L40 16 L52 24 L40 28 Z" fill="#16A34A" />
          <circle cx="34" cy="40" r="1.8" fill="#FEF08A" />
          <circle cx="46" cy="40" r="1.8" fill="#FEF08A" />
          <circle cx="40" cy="52" r="1.8" fill="#FEF08A" />
        </svg>
      );
    case 'watermelon':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 36 A28 28 0 0 0 68 36 Z" fill="#16A34A" />
          <path d="M18 36 A22 22 0 0 0 62 36 Z" fill="#EF4444" />
          <circle cx="32" cy="44" r="2" fill="#0F172A" />
          <circle cx="40" cy="50" r="2" fill="#0F172A" />
          <circle cx="48" cy="44" r="2" fill="#0F172A" />
        </svg>
      );
    case 'tomato':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="44" r="22" fill="#DC2626" />
          <path d="M30 24 L40 18 L50 24 L40 29 Z" fill="#16A34A" />
        </svg>
      );
    case 'carrot':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="24,26 56,26 40,70" fill="#F97316" />
          <line x1="40" y1="12" x2="40" y2="26" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <line x1="30" y1="15" x2="38" y2="26" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
          <line x1="50" y1="15" x2="42" y2="26" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bread':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="34" width="56" height="28" rx="14" fill="#D97706" />
          <ellipse cx="40" cy="34" rx="28" ry="13" fill="#F59E0B" />
          <line x1="25" y1="28" x2="32" y2="38" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="40" y1="26" x2="46" y2="37" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="28" x2="58" y2="37" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'egg':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 14 C52 14 60 34 60 48 C60 61 51 68 40 68 C29 68 20 61 20 48 C20 34 28 14 40 14 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        </svg>
      );
    case 'cheese':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="14,56 66,56 66,30 14,42" fill="#FACC15" />
          <polygon points="14,42 66,30 42,18" fill="#FDE047" />
          <circle cx="32" cy="48" r="4" fill="#CA8A04" />
          <circle cx="52" cy="44" r="5" fill="#CA8A04" />
        </svg>
      );
    case 'milk':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="24" y="24" width="32" height="44" rx="4" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="3" />
          <polygon points="24,24 40,12 56,24" fill="#BAE6FD" stroke="#38BDF8" strokeWidth="2" />
          <rect x="28" y="38" width="24" height="14" rx="2" fill="#0EA5E9" />
        </svg>
      );
    case 'coffee':
    case 'tea':
    case 'cup':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 32 H54 V50 C54 60 46 66 36 66 C26 66 18 60 18 50 Z" fill={kind === 'tea' ? '#D97706' : kind === 'coffee' ? '#78350F' : '#0EA5E9'} />
          <path d="M54 36 H61 C65 36 67 40 67 44 C67 48 65 52 61 52 H54" fill="none" stroke="#64748B" strokeWidth="4" />
          <line x1="28" y1="16" x2="28" y2="26" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line x1="42" y1="14" x2="42" y2="26" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'bottle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="34" y="10" width="12" height="10" rx="2" fill="#0284C7" />
          <path d="M32 20 L26 30 V66 C26 69 29 70 32 70 H48 C51 70 54 69 54 66 V30 L48 20 Z" fill="#38BDF8" />
        </svg>
      );
    case 'honey':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="22" y="26" width="36" height="40" rx="12" fill="#F59E0B" />
          <rect x="28" y="16" width="24" height="10" rx="3" fill="#92400E" />
        </svg>
      );
    case 'fish':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="44" cy="40" rx="22" ry="14" fill="#0EA5E9" />
          <polygon points="22,40 10,28 10,52" fill="#0284C7" />
          <circle cx="56" cy="36" r="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'meat':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="42" rx="24" ry="16" fill="#DC2626" />
          <ellipse cx="40" cy="42" rx="16" ry="9" fill="#FCA5A5" />
          <circle cx="34" cy="42" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'water':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 12 C40 12 18 38 18 52 C18 64 28 70 40 70 C52 70 62 64 62 52 C62 38 40 12 40 12 Z" fill="#0EA5E9" />
          <path d="M30 50 C30 58 35 61 38 62" stroke="#E0F2FE" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'bird':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="38" cy="46" rx="20" ry="14" fill="#0EA5E9" />
          <circle cx="52" cy="30" r="10" fill="#0284C7" />
          <polygon points="61,28 72,31 61,34" fill="#FFD100" />
          <circle cx="55" cy="28" r="2" fill="#FFFFFF" />
          <ellipse cx="34" cy="46" rx="10" ry="6" fill="#38BDF8" transform="rotate(-15 34 46)" />
        </svg>
      );
    case 'cat':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="20,34 22,14 36,26" fill="#F59E0B" />
          <polygon points="60,34 58,14 44,26" fill="#F59E0B" />
          <circle cx="40" cy="44" r="20" fill="#FBBF24" />
          <circle cx="33" cy="40" r="2.8" fill="#0F172A" />
          <circle cx="47" cy="40" r="2.8" fill="#0F172A" />
          <polygon points="37,47 43,47 40,51" fill="#EC4899" />
        </svg>
      );
    case 'dog':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="18" cy="42" rx="7" ry="14" fill="#78350F" />
          <ellipse cx="62" cy="42" rx="7" ry="14" fill="#78350F" />
          <circle cx="40" cy="42" r="19" fill="#B45309" />
          <circle cx="33" cy="38" r="2.8" fill="#0F172A" />
          <circle cx="47" cy="38" r="2.8" fill="#0F172A" />
          <ellipse cx="40" cy="48" rx="5" ry="3.5" fill="#0F172A" />
        </svg>
      );
    case 'horse':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 64 L32 28 L44 16 L58 26 L54 40 L42 40 L46 64 Z" fill="#92400E" />
          <circle cx="46" cy="27" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'sheep':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="32" cy="36" r="12" fill="#F1F5F9" />
          <circle cx="48" cy="36" r="12" fill="#F1F5F9" />
          <circle cx="40" cy="28" r="12" fill="#F8FAFC" />
          <circle cx="40" cy="46" r="12" fill="#F1F5F9" />
          <circle cx="40" cy="42" r="9" fill="#334155" />
          <circle cx="37" cy="40" r="1.8" fill="#FFFFFF" />
          <circle cx="43" cy="40" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 'cow':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="42" r="20" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />
          <circle cx="30" cy="34" r="6" fill="#1E293B" />
          <ellipse cx="40" cy="52" rx="12" ry="7" fill="#FBCFE8" />
          <circle cx="34" cy="38" r="2.5" fill="#0F172A" />
          <circle cx="48" cy="38" r="2.5" fill="#0F172A" />
        </svg>
      );
    case 'rabbit':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="31" cy="22" rx="6" ry="15" fill="#E2E8F0" />
          <ellipse cx="49" cy="22" rx="6" ry="15" fill="#E2E8F0" />
          <circle cx="40" cy="48" r="18" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="34" cy="45" r="2.5" fill="#0F172A" />
          <circle cx="46" cy="45" r="2.5" fill="#0F172A" />
          <circle cx="40" cy="51" r="2.5" fill="#F43F5E" />
        </svg>
      );
    case 'turtle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 52 A22 22 0 0 1 62 52 Z" fill="#15803D" />
          <circle cx="64" cy="48" r="6" fill="#22C55E" />
          <rect x="24" y="52" width="7" height="10" rx="2" fill="#22C55E" />
          <rect x="49" y="52" width="7" height="10" rx="2" fill="#22C55E" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="26" cy="34" rx="14" ry="11" fill="#F43F5E" />
          <ellipse cx="54" cy="34" rx="14" ry="11" fill="#F43F5E" />
          <ellipse cx="28" cy="50" rx="10" ry="8" fill="#FB923C" />
          <ellipse cx="52" cy="50" rx="10" ry="8" fill="#FB923C" />
          <rect x="38" y="24" width="4" height="36" rx="2" fill="#0F172A" />
        </svg>
      );
    case 'bee':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="34" cy="24" rx="8" ry="10" fill="#BAE6FD" />
          <ellipse cx="48" cy="24" rx="8" ry="10" fill="#BAE6FD" />
          <ellipse cx="40" cy="44" rx="18" ry="12" fill="#FACC15" />
          <line x1="34" y1="33" x2="34" y2="55" stroke="#0F172A" strokeWidth="4" />
          <line x1="46" y1="33" x2="46" y2="55" stroke="#0F172A" strokeWidth="4" />
        </svg>
      );
    case 'lion':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#B45309" />
          <circle cx="40" cy="40" r="15" fill="#FBBF24" />
          <circle cx="35" cy="38" r="2.2" fill="#0F172A" />
          <circle cx="45" cy="38" r="2.2" fill="#0F172A" />
          <polygon points="37,44 43,44 40,48" fill="#78350F" />
        </svg>
      );
    case 'dolphin':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 50 C20 26 48 18 66 36 C56 40 48 44 42 54 L36 46 C28 48 22 54 16 50 Z" fill="#0EA5E9" />
        </svg>
      );
    case 'book':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 20 L40 26 L40 64 L14 58 Z" fill="#1E3A8A" />
          <path d="M66 20 L40 26 L40 64 L66 58 Z" fill="#2563EB" />
          <path d="M18 24 L37 28 L37 59 L18 55 Z" fill="#FFFFFF" opacity="0.9" />
          <path d="M62 24 L43 28 L43 59 L62 55 Z" fill="#F8FAFC" opacity="0.9" />
        </svg>
      );
    case 'pen':
    case 'pencil':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-45 40 40)">
            <rect x="33" y="16" width="14" height="42" rx="3" fill={kind === 'pencil' ? '#FACC15' : '#2563EB'} />
            <polygon points="33,58 47,58 40,70" fill="#FDE68A" />
            <polygon points="38,66 42,66 40,70" fill="#0F172A" />
          </g>
        </svg>
      );
    case 'home':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,12 10,38 70,38" fill="#ED2024" />
          <rect x="18" y="38" width="44" height="30" rx="2" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
          <rect x="34" y="46" width="12" height="22" rx="2" fill="#009739" />
          <rect x="22" y="44" width="8" height="8" rx="1" fill="#FFD100" />
          <rect x="50" y="44" width="8" height="8" rx="1" fill="#FFD100" />
        </svg>
      );
    case 'door':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="24" y="12" width="32" height="56" rx="3" fill="#92400E" />
          <circle cx="49" cy="42" r="3" fill="#FFD100" />
        </svg>
      );
    case 'window':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="16" width="48" height="48" rx="4" fill="#BAE6FD" stroke="#475569" strokeWidth="4" />
          <line x1="40" y1="16" x2="40" y2="64" stroke="#475569" strokeWidth="3.5" />
          <line x1="16" y1="40" x2="64" y2="40" stroke="#475569" strokeWidth="3.5" />
        </svg>
      );
    case 'bed':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="40" width="56" height="16" rx="4" fill="#2563EB" />
          <rect x="14" y="32" width="16" height="10" rx="3" fill="#F8FAFC" />
          <line x1="14" y1="26" x2="14" y2="64" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <line x1="66" y1="38" x2="66" y2="64" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'chair':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="24" y1="18" x2="24" y2="64" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
          <line x1="24" y1="44" x2="56" y2="44" stroke="#B45309" strokeWidth="6" strokeLinecap="round" />
          <line x1="54" y1="44" x2="54" y2="64" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'table':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="30" width="56" height="8" rx="2" fill="#B45309" />
          <line x1="20" y1="38" x2="20" y2="62" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="38" x2="60" y2="62" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'key':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="26" cy="40" r="12" fill="none" stroke="#F59E0B" strokeWidth="6" />
          <line x1="38" y1="40" x2="66" y2="40" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          <line x1="56" y1="40" x2="56" y2="50" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
          <line x1="64" y1="40" x2="64" y2="50" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="24,38 56,38 48,16 32,16" fill="#FFD100" />
          <line x1="40" y1="38" x2="40" y2="62" stroke="#475569" strokeWidth="5" />
          <rect x="28" y="60" width="24" height="6" rx="3" fill="#334155" />
        </svg>
      );
    case 'candle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="32" y="34" width="16" height="32" rx="3" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M40 14 C46 20 46 28 40 30 C34 28 34 20 40 14 Z" fill="#F97316" />
        </svg>
      );
    case 'mirror':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="36" rx="18" ry="22" fill="#BAE6FD" stroke="#94A3B8" strokeWidth="4" />
          <line x1="40" y1="58" x2="40" y2="70" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'umbrella':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 42 A26 24 0 0 1 66 42 Z" fill="#0EA5E9" />
          <path d="M40 42 V62 C40 66 46 66 46 62" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bag':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M30 28 C30 18 50 18 50 28" fill="none" stroke="#78350F" strokeWidth="4" />
          <rect x="18" y="28" width="44" height="36" rx="6" fill="#D97706" />
        </svg>
      );
    case 'shirt':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M26 16 L12 28 L20 36 L26 30 V64 H54 V30 L60 36 L68 28 L54 16 L44 22 H36 Z" fill="#2563EB" />
        </svg>
      );
    case 'shoes':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M16 48 H56 C62 48 64 56 58 58 H16 V36 L28 32 L36 42 Z" fill="#0F172A" />
          <rect x="16" y="54" width="44" height="5" rx="2" fill="#E2E8F0" />
        </svg>
      );
    case 'hat':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M24 44 C24 26 56 26 56 44 Z" fill="#009739" />
          <rect x="12" y="44" width="56" height="7" rx="3.5" fill="#065F46" />
        </svg>
      );
    case 'glasses':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="25" cy="42" r="11" fill="#E0F2FE" stroke="#0F172A" strokeWidth="4" />
          <circle cx="55" cy="42" r="11" fill="#E0F2FE" stroke="#0F172A" strokeWidth="4" />
          <line x1="36" y1="42" x2="44" y2="42" stroke="#0F172A" strokeWidth="4" />
        </svg>
      );
    case 'gift':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="18" y="28" width="44" height="38" rx="4" fill="#EF4444" />
          <rect x="36" y="28" width="8" height="38" fill="#FFD100" />
          <rect x="18" y="42" width="44" height="8" fill="#FFD100" />
          <circle cx="34" cy="22" r="6" fill="none" stroke="#FFD100" strokeWidth="4" />
          <circle cx="46" cy="22" r="6" fill="none" stroke="#FFD100" strokeWidth="4" />
        </svg>
      );
    case 'bell':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M22 52 H58 L54 32 C54 22 48 16 40 16 C32 16 26 22 26 32 Z" fill="#FFD100" />
          <circle cx="40" cy="58" r="5" fill="#D97706" />
        </svg>
      );
    case 'phone':
    case 'tablet':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x={kind === 'tablet' ? '18' : '24'} y="12" width={kind === 'tablet' ? '44' : '32'} height="56" rx="6" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
          <rect x={kind === 'tablet' ? '22' : '28'} y="18" width={kind === 'tablet' ? '36' : '24'} height="40" rx="2" fill="#38BDF8" />
          <circle cx="40" cy="63" r="2.5" fill="#CBD5E1" />
        </svg>
      );
    case 'computer':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="14" y="16" width="52" height="34" rx="4" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
          <rect x="18" y="20" width="44" height="26" fill="#38BDF8" />
          <rect x="34" y="50" width="12" height="8" fill="#64748B" />
          <rect x="24" y="58" width="32" height="5" rx="2.5" fill="#475569" />
        </svg>
      );
    case 'camera':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="14" y="24" width="52" height="36" rx="6" fill="#1E293B" />
          <rect x="30" y="18" width="20" height="8" rx="2" fill="#475569" />
          <circle cx="40" cy="42" r="11" fill="#38BDF8" stroke="#F8FAFC" strokeWidth="3" />
        </svg>
      );
    case 'headphones':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 46 V38 A22 22 0 0 1 62 38 V46" fill="none" stroke="#1E293B" strokeWidth="5" />
          <rect x="12" y="42" width="10" height="20" rx="5" fill="#009739" />
          <rect x="58" y="42" width="10" height="20" rx="5" fill="#009739" />
        </svg>
      );
    case 'microphone':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="31" y="14" width="18" height="30" rx="9" fill="#009739" />
          <path d="M24 36 A16 16 0 0 0 56 36" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="52" x2="40" y2="66" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="28" y1="66" x2="52" y2="66" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'battery':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="24" y="18" width="32" height="50" rx="5" fill="#F8FAFC" stroke="#334155" strokeWidth="3" />
          <rect x="34" y="12" width="12" height="6" rx="2" fill="#334155" />
          <rect x="28" y="30" width="24" height="34" rx="2" fill="#16A34A" />
        </svg>
      );
    case 'envelope':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="22" width="56" height="36" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="3" />
          <polyline points="12,24 40,44 68,24" fill="none" stroke="#0EA5E9" strokeWidth="3" />
        </svg>
      );
    case 'newspaper':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="14" y="16" width="52" height="48" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
          <rect x="20" y="22" width="40" height="10" rx="2" fill="#334155" />
          <line x1="20" y1="40" x2="60" y2="40" stroke="#64748B" strokeWidth="3" />
          <line x1="20" y1="48" x2="60" y2="48" stroke="#64748B" strokeWidth="3" />
          <line x1="20" y1="56" x2="46" y2="56" stroke="#64748B" strokeWidth="3" />
        </svg>
      );
    case 'scissors':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="24" cy="56" r="8" fill="none" stroke="#EF4444" strokeWidth="4" />
          <circle cx="56" cy="56" r="8" fill="none" stroke="#EF4444" strokeWidth="4" />
          <line x1="28" y1="49" x2="52" y2="16" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
          <line x1="52" y1="49" x2="28" y2="16" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'microscope':
    case 'telescope':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="22" y1="44" x2="58" y2="20" stroke="#1E3A8A" strokeWidth="10" strokeLinecap="round" />
          <line x1="40" y1="36" x2="26" y2="66" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="36" x2="54" y2="66" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'music':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="26" cy="56" r="8" fill="#009739" />
          <circle cx="54" cy="50" r="8" fill="#009739" />
          <polyline points="34,56 34,20 62,14 62,50" fill="none" stroke="#009739" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'car':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M14 48 H66 V38 L56 26 H24 L14 38 Z" fill="#EF4444" />
          <rect x="26" y="29" width="28" height="9" rx="2" fill="#BAE6FD" />
          <circle cx="24" cy="50" r="7" fill="#0F172A" />
          <circle cx="56" cy="50" r="7" fill="#0F172A" />
        </svg>
      );
    case 'bus':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="12" y="20" width="56" height="32" rx="6" fill="#FACC15" />
          <rect x="16" y="25" width="20" height="12" rx="2" fill="#BAE6FD" />
          <rect x="42" y="25" width="20" height="12" rx="2" fill="#BAE6FD" />
          <circle cx="24" cy="54" r="6" fill="#0F172A" />
          <circle cx="56" cy="54" r="6" fill="#0F172A" />
        </svg>
      );
    case 'airplane':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 42 L66 36 C70 36 70 42 66 42 L12 46 Z" fill="#0284C7" />
          <polygon points="32,39 46,16 52,16 44,39" fill="#38BDF8" />
          <polygon points="32,43 46,64 52,64 44,43" fill="#38BDF8" />
          <polygon points="14,41 8,28 16,28 22,41" fill="#0284C7" />
        </svg>
      );
    case 'train':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="20" y="14" width="40" height="44" rx="8" fill="#2563EB" />
          <rect x="26" y="20" width="28" height="16" rx="3" fill="#BAE6FD" />
          <circle cx="28" cy="46" r="3" fill="#FFD100" />
          <circle cx="52" cy="46" r="3" fill="#FFD100" />
          <line x1="18" y1="66" x2="62" y2="66" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'bicycle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="22" cy="52" r="12" fill="none" stroke="#0F172A" strokeWidth="4" />
          <circle cx="58" cy="52" r="12" fill="none" stroke="#0F172A" strokeWidth="4" />
          <polyline points="22,52 38,34 58,52 40,52 30,34" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ship':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="14,46 66,46 58,62 22,62" fill="#1E3A8A" />
          <rect x="28" y="30" width="24" height="16" rx="2" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <rect x="36" y="20" width="8" height="10" fill="#EF4444" />
        </svg>
      );
    case 'map':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="14,20 32,14 48,20 66,14 66,60 48,66 32,60 14,66" fill="#BBF7D0" stroke="#16A34A" strokeWidth="3" />
          <line x1="32" y1="14" x2="32" y2="60" stroke="#16A34A" strokeWidth="2.5" />
          <line x1="48" y1="20" x2="48" y2="66" stroke="#16A34A" strokeWidth="2.5" />
        </svg>
      );
    case 'compass':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="4" />
          <polygon points="40,20 46,40 40,60 34,40" fill="#EF4444" />
          <polygon points="40,40 46,40 40,60 34,40" fill="#334155" />
        </svg>
      );
    case 'ticket':
    case 'passport':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="20" y="16" width="40" height="48" rx="5" fill={kind === 'passport' ? '#1E3A8A' : '#F59E0B'} />
          <circle cx="40" cy="36" r="9" fill="none" stroke="#FFD100" strokeWidth="2.5" />
          <line x1="28" y1="54" x2="52" y2="54" stroke="#FFFFFF" strokeWidth="3" />
        </svg>
      );
    case 'flag':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="20" y1="14" x2="20" y2="68" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          <rect x="22" y="16" width="44" height="10" fill="#ED2024" />
          <rect x="22" y="26" width="44" height="10" fill="#FFFFFF" />
          <rect x="22" y="36" width="44" height="10" fill="#009739" />
          <circle cx="44" cy="31" r="4.5" fill="#FFD100" />
        </svg>
      );
    case 'bridge':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <line x1="10" y1="50" x2="70" y2="50" stroke="#475569" strokeWidth="5" />
          <path d="M16 50 A24 24 0 0 1 64 50" fill="none" stroke="#EF4444" strokeWidth="5" />
        </svg>
      );
    case 'hospital':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="16" y="16" width="48" height="48" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          <rect x="35" y="24" width="10" height="32" rx="2" fill="#ED2024" />
          <rect x="24" y="35" width="32" height="10" rx="2" fill="#ED2024" />
        </svg>
      );
    case 'medicine':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <g transform="rotate(-45 40 40)">
            <rect x="28" y="16" width="24" height="24" rx="12" fill="#EF4444" />
            <rect x="28" y="40" width="24" height="24" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          </g>
        </svg>
      );
    case 'eye':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 40 C22 22 58 22 68 40 C58 58 22 58 12 40 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
          <circle cx="40" cy="40" r="10" fill="#0284C7" />
          <circle cx="40" cy="40" r="4.5" fill="#0F172A" />
        </svg>
      );
    case 'ear':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M28 32 C28 18 52 16 54 32 C56 44 46 48 44 56 C43 62 34 64 30 58" fill="none" stroke="#D97706" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'hand':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="24" y="36" width="32" height="28" rx="10" fill="#FBBF24" />
          <line x1="28" y1="20" x2="28" y2="38" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          <line x1="36" y1="16" x2="36" y2="38" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          <line x1="44" y1="16" x2="44" y2="38" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          <line x1="52" y1="22" x2="52" y2="38" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'mouth':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M18 40 C26 28 36 30 40 34 C44 30 54 28 62 40 C54 54 26 54 18 40 Z" fill="#EF4444" />
          <line x1="22" y1="40" x2="58" y2="40" stroke="#FFFFFF" strokeWidth="3" />
        </svg>
      );
    case 'smile':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#FFD100" />
          <circle cx="32" cy="34" r="3" fill="#0F172A" />
          <circle cx="48" cy="34" r="3" fill="#0F172A" />
          <path d="M28 46 Q40 58 52 46" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'sad':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#93C5FD" />
          <circle cx="32" cy="34" r="3" fill="#0F172A" />
          <circle cx="48" cy="34" r="3" fill="#0F172A" />
          <path d="M28 52 Q40 42 52 52" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'circle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="none" stroke="#009739" strokeWidth="6" />
        </svg>
      );
    case 'triangle':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,14 66,62 14,62" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinejoin="round" />
        </svg>
      );
    case 'square':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="18" y="18" width="44" height="44" rx="4" fill="none" stroke="#2563EB" strokeWidth="6" />
        </svg>
      );
    case 'tree':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <rect x="35" y="48" width="10" height="22" rx="2" fill="#78350F" />
          <circle cx="40" cy="34" r="18" fill="#009739" />
          <circle cx="28" cy="40" r="12" fill="#16A34A" />
          <circle cx="52" cy="40" r="12" fill="#16A34A" />
        </svg>
      );
    case 'star':
    case 'stars':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <polygon points="40,10 48,30 70,30 52,43 59,64 40,51 21,64 28,43 10,30 32,30" fill="#FFD100" stroke="#D97706" strokeWidth="2" />
        </svg>
      );
    case 'heart':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M40 66 C40 66 14 48 14 29 C14 19 22 14 30 14 C35 14 38 17 40 21 C42 17 45 14 50 14 C58 14 66 19 66 29 C66 48 40 66 40 66 Z" fill="#ED2024" />
        </svg>
      );
    case 'clock':
    case 'watch':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="26" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="5" />
          <line x1="40" y1="40" x2="40" y2="23" stroke="#ED2024" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="40" x2="54" y2="40" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="40" r="3" fill="#FFD100" />
        </svg>
      );
    case 'rainbow':
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <path d="M12 58 A28 28 0 0 1 68 58" fill="none" stroke="#ED2024" strokeWidth="7" strokeLinecap="round" />
          <path d="M20 58 A20 20 0 0 1 60 58" fill="none" stroke="#FFD100" strokeWidth="7" strokeLinecap="round" />
          <path d="M28 58 A12 12 0 0 1 52 58" fill="none" stroke="#009739" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 80 80" className={className} aria-hidden="true">
          <circle cx="40" cy="40" r="24" fill="#FFD100" />
          <circle cx="40" cy="40" r="14" fill="#009739" />
        </svg>
      );
  }
};
