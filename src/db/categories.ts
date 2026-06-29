import { supabase } from './supabase';

export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense';
  emoji: string | null;
}

export async function getCategories(type: 'income' | 'expense'): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, type, emoji')
    .eq('type', type)
    .order('id');
  if (error) throw error;
  return data as Category[];
}

export async function getCategoryById(id: number): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, type, emoji')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as Category) ?? null;
}

/** Cari kategori dari kata kunci hashtag, mis. "#makan" -> "Makan & Minum". */
export async function findCategoryByKeyword(
  type: 'income' | 'expense',
  keyword: string,
): Promise<Category | null> {
  const cats = await getCategories(type);
  const k = keyword.toLowerCase();
  return cats.find((c) => c.name.toLowerCase().includes(k)) ?? null;
}
