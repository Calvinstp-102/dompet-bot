import type { Context } from 'grammy';
import type { DbUser } from './db/supabase';

/**
 * Context custom: Context bawaan grammY + `dbUser`.
 * `dbUser` diisi oleh middleware auth, jadi pasti ada
 * di semua handler (auth jalan paling depan).
 */
export interface MyContext extends Context {
  dbUser: DbUser;
}
