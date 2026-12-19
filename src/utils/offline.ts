import { OfflinePack, TargetLanguage } from '../types';

const OFFLINE_STORAGE_KEY = 'ziman_saz_offline_packs_v1';

export function getOfflinePacks(): OfflinePack[] {
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflinePack(pack: OfflinePack): OfflinePack[] {
  const existing = getOfflinePacks();
  const filtered = existing.filter((p) => p.id !== pack.id);
  const next = [pack, ...filtered];
  try {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {
    console.warn('Offline storage limit reached:', e);
  }
  return next;
}

export function removeOfflinePack(packId: string): OfflinePack[] {
  const existing = getOfflinePacks();
  const next = existing.filter((p) => p.id !== packId);
  try {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function isUnitDownloadedOffline(lang: TargetLanguage, unitIndex: number): boolean {
  const packs = getOfflinePacks();
  return packs.some((p) => p.targetLanguage === lang && p.unitIndex === unitIndex);
}

export function getOfflineStageItem(lang: TargetLanguage, stageId: number) {
  const packs = getOfflinePacks();
  for (const p of packs) {
    if (p.targetLanguage !== lang) continue;
    const found = p.stages.find((s) => s.stageId === stageId);
    if (found) return found;
  }
  return null;
}
