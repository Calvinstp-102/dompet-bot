/**
 * Parser & formatter nominal rupiah.
 */

/**
 * Ubah input bebas jadi angka rupiah utuh.
 * Contoh yang dikenali:
 *   "50000"    -> 50000
 *   "50.000"   -> 50000   (titik = pemisah ribuan)
 *   "50rb"     -> 50000
 *   "50k"      -> 50000
 *   "1,5jt"    -> 1500000
 *   "2juta"    -> 2000000
 * Balikin null kalau gak valid.
 */
export function parseAmount(raw: string): number | null {
  let s = raw.toLowerCase().replace(/\s+/g, '').replace(/rp/g, '');
  if (!s) return null;

  let multiplier = 1;
  const suffix = s.match(/(jt|juta|rb|ribu|k|m)$/);
  if (suffix) {
    const u = suffix[1];
    multiplier = u === 'jt' || u === 'juta' || u === 'm' ? 1_000_000 : 1_000;
    s = s.slice(0, -u.length);
  }

  let num: number;
  if (multiplier > 1) {
    // ada suffix -> titik/koma dianggap desimal (mis. 1,5jt)
    num = parseFloat(s.replace(',', '.'));
  } else {
    // tanpa suffix -> titik/koma dianggap pemisah ribuan
    num = parseInt(s.replace(/[.,]/g, ''), 10);
  }

  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * multiplier);
}

/** 50000 -> "Rp50.000" */
export function formatRupiah(n: number): string {
  return 'Rp' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
