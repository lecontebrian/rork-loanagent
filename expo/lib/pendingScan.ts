import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ApplicantData } from '@/types/loanAgent';

const SCAN_KEY = '@loanagent_pending_scan';

export async function savePendingScan(data: ApplicantData): Promise<void> {
  await AsyncStorage.setItem(SCAN_KEY, JSON.stringify(data));
}

export async function readPendingScan(): Promise<ApplicantData | null> {
  const raw = await AsyncStorage.getItem(SCAN_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ApplicantData;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function clearPendingScan(): Promise<void> {
  await AsyncStorage.removeItem(SCAN_KEY);
}
