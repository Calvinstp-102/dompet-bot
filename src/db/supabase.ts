import { createClient } from '@supabase/supabase-js';
import { config } from '../config';

/**
 * Client Supabase pakai SERVICE_ROLE key.
 * Key ini bypass RLS, jadi cuma dipakai di server (jangan pernah dikirim ke client).
 */
export const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export interface DbUser {
  id: number;
  telegram_id: number;
  name: string;
}

/**
 * Ambil user dari tabel `users` berdasarkan telegram_id.
 * Kalau belum ada, bikinkan barunya. Dipakai buat atribusi
 * (nyatet siapa yang input tiap transaksi).
 */
export async function getOrCreateUser(telegramId: number, name: string): Promise<DbUser> {
  const { data: existing, error: selectError } = await supabase
    .from('users')
    .select('id, telegram_id, name')
    .eq('telegram_id', telegramId)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return existing as DbUser;

  const { data: created, error: insertError } = await supabase
    .from('users')
    .insert({ telegram_id: telegramId, name })
    .select('id, telegram_id, name')
    .single();

  if (insertError) throw insertError;
  return created as DbUser;
}
