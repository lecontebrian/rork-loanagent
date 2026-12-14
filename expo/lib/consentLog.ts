import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSupabase } from '@/lib/supabaseSync';

const STORAGE_KEY = '@loanagent_consent_log';

export type ConsentKind = 'not-the-lender' | 'credit-pull' | 'lender-referral' | 'bank-link' | 'payment';

export interface ConsentEvent {
  id: string;
  kind: ConsentKind;
  statement: string;
  createdAt: string;
}

export async function readConsentLog(): Promise<ConsentEvent[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as ConsentEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function recordConsent(kind: ConsentKind, statement: string): Promise<ConsentEvent> {
  const event: ConsentEvent = {
    id: `consent-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    statement,
    createdAt: new Date().toISOString(),
  };
  const existing = await readConsentLog();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([event, ...existing].slice(0, 200)));

  const supabase = getSupabase();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user.id;
    if (userId) {
      await supabase.from('consent_events').insert({
        id: event.id,
        user_id: userId,
        kind: event.kind,
        statement: event.statement,
        created_at: event.createdAt,
      });
    }
  }
  return event;
}
