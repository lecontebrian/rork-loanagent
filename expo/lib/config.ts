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

export const appConfig = {
  rorkApiBaseUrl: readEnv(process.env.EXPO_PUBLIC_RORK_API_BASE_URL),
  plaidClientId: readEnv(process.env.EXPO_PUBLIC_PLAID_CLIENT_ID),
  plaidEnv: readEnv(process.env.EXPO_PUBLIC_PLAID_ENV) || 'sandbox',
  experianPartnerId: readEnv(process.env.EXPO_PUBLIC_EXPERIAN_PARTNER_ID),
  stripePublishableKey: readEnv(process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY),
  supportEmail: readEnv(process.env.EXPO_PUBLIC_SUPPORT_EMAIL),
  googleWebClientId: readEnv(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID),
  appleServiceId: readEnv(process.env.EXPO_PUBLIC_APPLE_SERVICE_ID),
  helpCenterUrl: readEnv(process.env.EXPO_PUBLIC_HELP_CENTER_URL),
};

export const services = {
  hostedAgent: appConfig.rorkApiBaseUrl.length > 0,
  plaid: appConfig.plaidClientId.length > 0,
  experian: appConfig.experianPartnerId.length > 0,
  stripe: appConfig.stripePublishableKey.length > 0,
  supportEmail: appConfig.supportEmail.length > 0,
  googleAuth: appConfig.googleWebClientId.length > 0,
  appleAuth: appConfig.appleServiceId.length > 0,
  helpCenter: appConfig.helpCenterUrl.length > 0,
};
