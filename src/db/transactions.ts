import { supabase } from './supabase';

export interface TxnInput {
  userId: number;
  type: 'income' | 'expense';
  amount: number;
  description?: string | null;
  categoryId?: number | null;
  source?: 'manual' | 'ocr';
}

export interface Txn {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  description: string | null;
  category_id: number | null;
  occurred_at: string;
}

export interface RecentTxn {
  id: number;
  type: 'income' | 'expense';
  amount: number;
  description: string | null;
  occurred_at: string;
  categories: { name: string; emoji: string | null } | null;
}

export async function createTransaction(input: TxnInput): Promise<Txn> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: input.userId,
      type: input.type,
      amount: input.amount,
      description: input.description ?? null,
      category_id: input.categoryId ?? null,
      source: input.source ?? 'manual',
    })
    .select('id, type, amount, description, category_id, occurred_at')
    .single();
  if (error) throw error;
  return data as Txn;
}

export async function setTransactionCategory(txnId: number, categoryId: number): Promise<void> {
  const { error } = await supabase
    .from('transactions')
    .update({ category_id: categoryId })
    .eq('id', txnId);
  if (error) throw error;
}

export async function deleteTransaction(txnId: number): Promise<boolean> {
  const { data, error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', txnId)
    .select('id');
  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

export async function listRecentTransactions(limit = 10): Promise<RecentTxn[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('id, type, amount, description, occurred_at, categories ( name, emoji )')
    .order('occurred_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as RecentTxn[];
}
