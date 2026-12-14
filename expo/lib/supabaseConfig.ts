export interface SupabaseSettings {
  url: string;
  anonKey: string;
  enabled: boolean;
}

export function readSupabaseSettings(
  env?: Record<string, string | undefined>,
): SupabaseSettings {
  // Read the public vars directly so Expo can inline them in production.
  // A passed-in object is for tests and stays off the live environment.
  const url = ((env ? env.EXPO_PUBLIC_SUPABASE_URL : process.env.EXPO_PUBLIC_SUPABASE_URL) || '').trim();
  const anonKey = ((env ? env.EXPO_PUBLIC_SUPABASE_ANON_KEY : process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) || '').trim();
  return { url, anonKey, enabled: url.length > 0 && anonKey.length > 0 };
}
