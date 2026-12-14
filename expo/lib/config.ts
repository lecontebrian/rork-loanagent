/**
 * External services are optional. When a value is empty, the app uses an
 * on-device fallback and tells the user what credential would turn on the
 * live integration. Never invent credentials.
 *
 * Copy expo/.env.example to expo/.env.local and fill in only the keys you have.
 */
function readEnv(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

export interface AppEnv {
  EXPO_PUBLIC_RORK_API_BASE_URL?: string;
  EXPO_PUBLIC_PLAID_CLIENT_ID?: string;
  EXPO_PUBLIC_PLAID_ENV?: string;
  EXPO_PUBLIC_EXPERIAN_PARTNER_ID?: string;
  EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string;
  EXPO_PUBLIC_SUPPORT_EMAIL?: string;
  EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?: string;
  EXPO_PUBLIC_APPLE_SERVICE_ID?: string;
  EXPO_PUBLIC_HELP_CENTER_URL?: string;
  EXPO_PUBLIC_SENTRY_DSN?: string;
}

export function deriveConfig(env: AppEnv) {
  return {
    rorkApiBaseUrl: readEnv(env.EXPO_PUBLIC_RORK_API_BASE_URL),
    plaidClientId: readEnv(env.EXPO_PUBLIC_PLAID_CLIENT_ID),
    plaidEnv: readEnv(env.EXPO_PUBLIC_PLAID_ENV) || 'sandbox',
    experianPartnerId: readEnv(env.EXPO_PUBLIC_EXPERIAN_PARTNER_ID),
    stripePublishableKey: readEnv(env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY),
    supportEmail: readEnv(env.EXPO_PUBLIC_SUPPORT_EMAIL),
    googleWebClientId: readEnv(env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID),
    appleServiceId: readEnv(env.EXPO_PUBLIC_APPLE_SERVICE_ID),
    helpCenterUrl: readEnv(env.EXPO_PUBLIC_HELP_CENTER_URL),
    sentryDsn: readEnv(env.EXPO_PUBLIC_SENTRY_DSN),
  };
}

export function deriveServices(env: AppEnv) {
  const config = deriveConfig(env);
  return {
    hostedAgent: config.rorkApiBaseUrl.length > 0,
    plaid: config.plaidClientId.length > 0,
    experian: config.experianPartnerId.length > 0,
    stripe: config.stripePublishableKey.length > 0,
    supportEmail: config.supportEmail.length > 0,
    googleAuth: config.googleWebClientId.length > 0,
    appleAuth: config.appleServiceId.length > 0,
    helpCenter: config.helpCenterUrl.length > 0,
    sentry: config.sentryDsn.length > 0,
  };
}

export const appConfig = deriveConfig(process.env as AppEnv);
export const services = deriveServices(process.env as AppEnv);
