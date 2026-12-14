export interface OcrOutcome {
  text: string;
  provider: 'remote' | 'manual';
}

export function ocrEndpoint(env: Record<string, string | undefined>): string {
  return (env.EXPO_PUBLIC_OCR_URL || '').trim();
}

/**
 * Sends a document image to a configured OCR endpoint.
 * With no endpoint, the caller asks the person to type or paste the text.
 * Expected JSON response: { "text": "..." }.
 */
export async function recognizeDocument(
  input: { base64?: string | null; mimeType?: string },
  env: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
  fetchImpl: typeof fetch = globalThis.fetch,
): Promise<OcrOutcome> {
  const endpoint = ocrEndpoint(env);
  if (!endpoint || !input.base64) return { text: '', provider: 'manual' };
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const apiKey = (env.EXPO_PUBLIC_OCR_API_KEY || '').trim();
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ imageBase64: input.base64, mimeType: input.mimeType || 'image/jpeg' }),
  });
  if (!response.ok) return { text: '', provider: 'manual' };
  const body = await response.json() as { text?: unknown };
  return {
    text: typeof body.text === 'string' ? body.text : '',
    provider: 'remote',
  };
}
