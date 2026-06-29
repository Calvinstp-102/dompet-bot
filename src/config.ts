/**
 * Baca & validasi environment variables.
 * Kalau ada yang kurang, langsung error pas startup (fail fast).
 */

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable wajib gak keisi: ${name}`);
  }
  return value;
}

export const config = {
  botToken: required('TELEGRAM_BOT_TOKEN'),
  webhookSecret: required('TELEGRAM_WEBHOOK_SECRET'),
  supabaseUrl: required('SUPABASE_URL'),
  supabaseServiceKey: required('SUPABASE_SERVICE_ROLE_KEY'),

  // "11111111,22222222" -> [11111111, 22222222]
  allowedUserIds: required('ALLOWED_USER_IDS')
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n)),
};
