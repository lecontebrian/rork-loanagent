import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readSupabaseSettings } from '@/lib/supabaseConfig';

export { readSupabaseSettings } from '@/lib/supabaseConfig';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  const settings = readSupabaseSettings();
  if (!settings.enabled) return null;
  if (!client) {
    client = createClient(settings.url, settings.anonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

export async function signUpOrIn(email: string, password: string): Promise<{ ok: boolean; message: string }> {
  const supabase = getSupabase();
  if (!supabase) return { ok: true, message: 'On-device profile only.' };
  const created = await supabase.auth.signUp({ email, password });
  if (!created.error) return { ok: true, message: 'Account created.' };
  const signedIn = await supabase.auth.signInWithPassword({ email, password });
  if (!signedIn.error) return { ok: true, message: 'Signed in.' };
  return { ok: false, message: signedIn.error.message };
}

export async function pushWorkspace(state: unknown): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  await supabase.from('profiles').upsert({
    id: userId,
    app_state: state,
    updated_at: new Date().toISOString(),
  });
}

export async function pullWorkspace(): Promise<Record<string, unknown> | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return null;
  const { data: row, error } = await supabase
    .from('profiles')
    .select('app_state')
    .eq('id', userId)
    .maybeSingle();
  if (error || !row || typeof row.app_state !== 'object' || row.app_state === null) return null;
  return row.app_state as Record<string, unknown>;
}
