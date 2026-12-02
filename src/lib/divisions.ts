import type { PropertyCategory, PropertySubType } from '@/types/property';

export interface DivisionTheme {
  id: PropertyCategory;
  shortLabel: string;
  subtitle: string;
  subtypes: PropertySubType[];
  // Tailwind classes para diferenciar a simple vista en toda la web
  badgeClass: string;
  softBgClass: string;
  borderTopClass: string;
  chipActiveClass: string;
  chipInactiveClass: string;
  dotClass: string;
}

export const DIVISIONS: Record<PropertyCategory, DivisionTheme> = {
  'Urbano / Residencial': {
    id: 'Urbano / Residencial',
    shortLabel: 'Urbano / Residencial',
    subtitle: 'Casas, departamentos, PH, dúplex y lotes urbanos',
    subtypes: [
      'Casa',
      'Departamento',
      'Casa + Departamentos',
      'PH',
      'Dúplex',
      'Lote urbano',
      'Otro',
    ],
    badgeClass: 'bg-[#E83E8C] text-white',
    softBgClass: 'bg-[#FCE7F3] text-[#9D174D]',
    borderTopClass: 'border-t-4 border-[#E83E8C]',
    chipActiveClass: 'bg-[#E83E8C] text-white border-[#E83E8C] shadow-sm',
    chipInactiveClass:
      'bg-white text-[#9D174D] border-[#F472B6] hover:bg-[#FCE7F3]',
    dotClass: 'bg-[#E83E8C]',
  },
  'Campos y Chacras': {
    id: 'Campos y Chacras',
    shortLabel: 'Campos y Chacras',
    subtitle: 'Campos de cultivo, crianza, chacras, countries y quintas',
    subtypes: [
      'Campo de cultivo',
      'Campo de crianza',
      'Campo mixto',
      'Chacra',
      'Quinta',
      'Country / Barrio cerrado',
      'Fracción rural',
      'Otro',
    ],
    badgeClass: 'bg-[#1F7A4C] text-white',
    softBgClass: 'bg-[#DCFCE7] text-[#166534]',
    borderTopClass: 'border-t-4 border-[#1F7A4C]',
    chipActiveClass: 'bg-[#1F7A4C] text-white border-[#1F7A4C] shadow-sm',
    chipInactiveClass:
      'bg-white text-[#166534] border-[#4ADE80] hover:bg-[#DCFCE7]',
    dotClass: 'bg-[#1F7A4C]',
  },
  'Industria y Comercio': {
    id: 'Industria y Comercio',
    shortLabel: 'Industria y Comercio',
    subtitle: 'Naves industriales, galpones, tinglados, locales y depósitos',
    subtypes: [
      'Nave industrial',
      'Galpón',
      'Tinglado',
      'Local comercial',
      'Depósito / Logística',
      'Parque industrial',
      'Oficina comercial',
      'Otro',
    ],
    badgeClass:
      'bg-gradient-to-r from-[#374151] via-[#4B5563] to-[#6B7280] text-white',
    softBgClass: 'bg-[#E5E7EB] text-[#1F2937]',
    borderTopClass: 'border-t-4 border-[#4B5563]',
    chipActiveClass:
      'bg-gradient-to-r from-[#374151] to-[#6B7280] text-white border-[#374151] shadow-sm',
    chipInactiveClass:
      'bg-white text-[#374151] border-[#9CA3AF] hover:bg-[#E5E7EB]',
    dotClass: 'bg-[#4B5563]',
  },
};

export const DIVISION_LIST: PropertyCategory[] = [
  'Urbano / Residencial',
  'Campos y Chacras',
  'Industria y Comercio',
];

export function normalizeCategory(raw: string): PropertyCategory {
  if (raw === 'Urbano / Residencial' || raw === 'Residencial') {
    return 'Urbano / Residencial';
  }
  if (
    raw === 'Campos y Chacras' ||
    raw === 'Campos y chacras'
  ) {
    return 'Campos y Chacras';
  }
  if (
    raw === 'Industria y Comercio' ||
    raw === 'Industrial' ||
    raw === 'Logística'
  ) {
    return 'Industria y Comercio';
  }
  return 'Urbano / Residencial';
}

export function getDivisionTheme(raw: string): DivisionTheme {
  return DIVISIONS[normalizeCategory(raw)];
}
