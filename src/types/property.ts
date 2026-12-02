export type PropertyCategory =
  | 'Urbano / Residencial'
  | 'Campos y Chacras'
  | 'Industria y Comercio';

export type PropertySubType =
  // Urbano / Residencial
  | 'Casa'
  | 'Departamento'
  | 'Casa + Departamentos'
  | 'PH'
  | 'Dúplex'
  | 'Lote urbano'
  // Campos y Chacras (incluye countries y quintas)
  | 'Campo de cultivo'
  | 'Campo de crianza'
  | 'Campo mixto'
  | 'Chacra'
  | 'Quinta'
  | 'Country / Barrio cerrado'
  | 'Fracción rural'
  // Industria y Comercio
  | 'Nave industrial'
  | 'Galpón'
  | 'Tinglado'
  | 'Local comercial'
  | 'Depósito / Logística'
  | 'Parque industrial'
  | 'Oficina comercial'
  | 'Otro';

export type OperationType = 'venta' | 'alquiler' | 'ambas';

export type Currency = 'USD' | 'ARS';

export type RentUnit = 'día' | 'semana' | 'quincena' | 'mes';

export type GeneralCondition =
  | 'Excelente'
  | 'Muy bueno'
  | 'Bueno'
  | 'Regular'
  | 'Malo';

export interface PropertyServices {
  agua: boolean;
  gas: boolean;
  electricidad: boolean;
  cloacas: boolean;
  internet: boolean;
  pavimento: boolean;
  alumbradoPublico: boolean;
}

export interface PropertyLegal {
  escritura: boolean;
  planoAprobado: boolean;
  reglamentoCopropiedad: boolean;
  hipoteca: boolean;
  embargos: boolean;
  sucesion: boolean;
  aptoCredito: boolean;
  otros?: string;
}

export interface PropertyAppraisal {
  propietarioNombre?: string;
  propietarioTelefono?: string;
  propietarioEmail?: string;
  tasador?: string;
  matricula?: string;
  valorM2Zona?: number | null;
  valorTerreno?: number | null;
  valorMejoras?: number | null;
  ajustes?: number | null;
  valorFinalSugerido?: number | null;
  valorPublicacionRecomendado?: number | null;
  valorEstimadoCierre?: number | null;
  observacionesInternas?: string;
}

export interface Property {
  id: string;
  slug: string;
  name: string;
  category: PropertyCategory;
  subType: PropertySubType;
  op: OperationType;
  salePrice: number | null;
  saleCur: Currency;
  rentPrice: number | null;
  rentCur: Currency;
  rentUnit: RentUnit;
  guests: number | null;

  // Ubicación
  address: string;
  locality: string;
  province: string;
  coords?: string;

  // Medidas y características
  totalAreaM2?: number | null;
  coveredAreaM2?: number | null;
  semiCoveredAreaM2?: number | null;
  rooms?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  garages?: number | null;
  ageYears?: number | null;
  orientation?: string;
  condition?: GeneralCondition;

  // Comodidades y servicios
  features: string[];
  services: PropertyServices;
  legal: PropertyLegal;

  // Contenido público y SEO
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  banner: boolean;
  published: boolean;

  // Multimedia y disponibilidad
  photos: string[];
  videos: string[];
  booked: string[]; // YYYY-MM-DD

  // Uso interno (Planilla de Tasación — nunca se muestra en público)
  appraisal?: PropertyAppraisal;

  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  brandName: string;
  whatsapp: string;
  email: string;
  pin: string;
  cityBase: string;
}

export interface Database {
  properties: Property[];
  settings: SiteSettings;
}
