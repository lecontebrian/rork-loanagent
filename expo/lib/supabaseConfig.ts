export interface SupabaseSettings {
  url: string;
  anonKey: string;
  enabled: boolean;
}

export function readSupabaseSettings(
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
): SupabaseSettings {
  const url = (env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
  const anonKey = (env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  return { url, anonKey, enabled: url.length > 0 && anonKey.length > 0 };
}
