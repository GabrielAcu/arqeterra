import type { Currency, OperationType, Property } from '@/types/property';

export const OP_LABELS: Record<OperationType, string> = {
  venta: 'Venta',
  alquiler: 'Alquiler temporario',
  ambas: 'Alquiler y venta',
};

export const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export const SEASON_MONTHS = [
  { y: 2026, m: 11 }, // Diciembre 2026
  { y: 2027, m: 0 }, // Enero 2027
  { y: 2027, m: 1 }, // Febrero 2027
  { y: 2027, m: 2 }, // Marzo 2027
];

export function formatMoney(n: number | null | undefined, cur: Currency): string {
  if (n == null || Number.isNaN(n)) return 'Consultar';
  const prefix = cur === 'USD' ? 'USD ' : '$ ';
  return prefix + Number(n).toLocaleString('es-AR');
}

export function formatPropertyPrice(p: Pick<Property, 'op' | 'salePrice' | 'saleCur' | 'rentPrice' | 'rentCur' | 'rentUnit'>): string {
  const parts: string[] = [];
  if (p.op !== 'alquiler') {
    parts.push(`Venta: ${formatMoney(p.salePrice, p.saleCur)}`);
  }
  if (p.op !== 'venta') {
    parts.push(
      `Alquiler: ${
        p.rentPrice != null
          ? `${formatMoney(p.rentPrice, p.rentCur)} / ${p.rentUnit}`
          : 'Consultar'
      }`
    );
  }
  return parts.join(' · ');
}

export function fullAddress(p: Pick<Property, 'address' | 'locality' | 'province'>): string {
  return [p.address, p.locality, p.province].filter(Boolean).join(', ');
}

export function isoDate(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function formatDateAr(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return isoDate(dt.getFullYear(), dt.getMonth(), dt.getDate());
}

export function nightsBetween(startIso: string, endIso: string): number {
  const a = new Date(`${startIso}T00:00:00`).getTime();
  const b = new Date(`${endIso}T00:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}

export const DEFAULT_WHATSAPP = '5491128745163';
export const DEFAULT_PHONE_DISPLAY = '11 2874-5163';

export function buildWhatsAppUrl(phone: string, text: string): string {
  const clean = (phone || '').replace(/\D/g, '') || DEFAULT_WHATSAPP;
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}
