/**
 * Crash and error reporting via Sentry's store API.
 * No-op when EXPO_PUBLIC_SENTRY_DSN is empty. No SDK is loaded, so an unset
 * DSN cannot pull native modules into the web bundle.
 */

export interface SentryTarget {
  key: string;
  storeUrl: string;
}

export function isErrorReportingEnabled(dsn: string | undefined | null): boolean {
  return typeof dsn === 'string' && dsn.trim().length > 0;
}

export function parseSentryDsn(dsn: string): SentryTarget | null {
  const trimmed = dsn.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    const key = decodeURIComponent(url.username);
    const projectId = url.pathname.replace(/\//g, '');
    if (!key || !projectId || !url.host) return null;
    return {
      key,
      storeUrl: `${url.protocol}//${url.host}/api/${projectId}/store/`,
    };
  } catch {
    return null;
  }
}

function eventId(): string {
  const bytes = new Uint8Array(16);
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function errorParts(error: unknown): { type: string; value: string; stack?: string } {
  if (error instanceof Error) {
    return { type: error.name || 'Error', value: error.message, stack: error.stack };
  }
  return { type: 'Error', value: typeof error === 'string' ? error : 'Unknown error' };
}

let installed = false;

export function initErrorReporting(dsn: string | undefined = process.env.EXPO_PUBLIC_SENTRY_DSN): void {
  if (!isErrorReportingEnabled(dsn) || installed) return;
  if (!parseSentryDsn(dsn || '')) return;
  installed = true;

  const errorUtils = (globalThis as {
    ErrorUtils?: {
      getGlobalHandler?: () => (error: unknown, isFatal?: boolean) => void;
      setGlobalHandler?: (handler: (error: unknown, isFatal?: boolean) => void) => void;
    };
  }).ErrorUtils;

  if (!errorUtils?.getGlobalHandler || !errorUtils.setGlobalHandler) return;
  const previous = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error, isFatal) => {
    captureException(error, { fatal: Boolean(isFatal) });
    if (typeof previous === 'function') previous(error, isFatal);
  });
}

export function captureException(
  error: unknown,
  extra?: Record<string, unknown>,
  dsn: string | undefined = process.env.EXPO_PUBLIC_SENTRY_DSN,
): void {
  if (!isErrorReportingEnabled(dsn)) return;
  const target = parseSentryDsn(dsn || '');
  if (!target) return;

  const parts = errorParts(error);
  const payload = {
    event_id: eventId(),
    timestamp: new Date().toISOString(),
    platform: 'javascript',
    level: 'error',
    message: parts.value,
    exception: {
      values: [
        {
          type: parts.type,
          value: parts.value,
          stacktrace: parts.stack ? { frames: [{ filename: 'app', function: parts.stack.slice(0, 2000) }] } : undefined,
        },
      ],
    },
    extra: extra || undefined,
  };

  const send = globalThis.fetch;
  if (typeof send !== 'function') return;
  void send(target.storeUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${target.key}, sentry_client=loanagent/1.0`,
    },
    body: JSON.stringify(payload),
  }).catch(() => {
    // Reporting must not take down the screen that already failed.
  });
}
