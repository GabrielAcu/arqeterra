'use client';

import { useState } from 'react';
import {
  Camera,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  FileText,
  Home,
  MapPin,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import type {
  Currency,
  GeneralCondition,
  OperationType,
  Property,
  PropertyCategory,
  PropertySubType,
  RentUnit,
} from '@/types/property';
import { api } from '@/lib/api-client';
import { isoDate, MONTH_NAMES, OP_LABELS, SEASON_MONTHS } from '@/lib/format';
import {
  DIVISION_LIST,
  DIVISIONS,
  normalizeCategory,
} from '@/lib/divisions';
import { parseVideoUrl } from '@/components/PropertyVideos';

const STEPS = [
  { id: 0, title: 'Básicos', hint: 'Nombre, tipo y operación', icon: Home },
  { id: 1, title: 'Precios', hint: 'Venta y alquiler', icon: DollarSign },
  { id: 2, title: 'Ubicación', hint: 'Dirección y medidas', icon: MapPin },
  { id: 3, title: 'Servicios', hint: 'Comodidades y texto', icon: FileText },
  { id: 4, title: 'Legal / Tasación', hint: 'Planilla interna', icon: ShieldCheck },
  { id: 5, title: 'Fotos', hint: 'Galería y videos', icon: Camera },
  { id: 6, title: 'Calendario', hint: 'Fechas ocupadas', icon: Calendar },
];

const CONDITIONS: GeneralCondition[] = [
  'Excelente',
  'Muy bueno',
  'Bueno',
  'Regular',
  'Malo',
];

const QUICK_FEATURES = [
  'Patio',
  'Parrilla',
  'Balcón',
  'Piscina',
  'Quincho',
  'Calefacción',
  'Lavadero',
  'Terraza',
  'Aire acondicionado',
  'Espacio vehicular',
];

export function createEmptyProperty(): Property {
  const now = new Date().toISOString();
  return {
    id: '',
    slug: '',
    name: '',
    category: 'Urbano / Residencial',
    subType: 'Casa',
    op: 'venta',
    salePrice: null,
    saleCur: 'USD',
    rentPrice: null,
    rentCur: 'ARS',
    rentUnit: 'día',
    guests: null,
    address: '',
    locality: 'Santa Teresita',
    province: 'Buenos Aires',
    coords: '',
    totalAreaM2: null,
    coveredAreaM2: null,
    semiCoveredAreaM2: null,
    rooms: null,
    bedrooms: null,
    bathrooms: null,
    garages: null,
    ageYears: null,
    orientation: '',
    condition: 'Muy bueno',
    features: [],
    services: {
      agua: false,
      gas: false,
      electricidad: false,
      cloacas: false,
      internet: false,
      pavimento: false,
      alumbradoPublico: false,
    },
    legal: {
      escritura: false,
      planoAprobado: false,
      reglamentoCopropiedad: false,
      hipoteca: false,
      embargos: false,
      sucesion: false,
      aptoCredito: false,
    },
    description: '',
    banner: false,
    published: true,
    photos: [],
    videos: [],
    booked: [],
    appraisal: {},
    createdAt: now,
    updatedAt: now,
  };
}

function toNum(v: string): number | null {
  return v.trim() === '' ? null : Number(v);
}

export default function PropertyWizard({
  initial,
  isNew,
  initialStep = 0,
  onCancel,
  onSaved,
  onDeleted,
}: {
  initial: Property;
  isNew: boolean;
  initialStep?: number;
  onCancel: () => void;
  onSaved: (p: Property) => void;
  onDeleted?: () => void;
}) {
  const [draft, setDraft] = useState<Property>(() => ({
    ...initial,
    category: normalizeCategory(initial.category),
  }));
  const [step, setStep] = useState(initialStep);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [zoomIdx, setZoomIdx] = useState<number | null>(null);
  const [error, setError] = useState('');

  const activeDivision = DIVISIONS[normalizeCategory(draft.category)];

  const selectDivision = (cat: PropertyCategory) => {
    const allowed = DIVISIONS[cat].subtypes;
    setDraft((prev) => ({
      ...prev,
      category: cat,
      subType: allowed.includes(prev.subType) ? prev.subType : allowed[0],
    }));
  };

  const update = <K extends keyof Property>(key: K, value: Property[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleService = (key: keyof Property['services']) => {
    setDraft((prev) => ({
      ...prev,
      services: { ...prev.services, [key]: !prev.services[key] },
    }));
  };

  const toggleLegal = (
    key: Exclude<keyof Property['legal'], 'otros'>
  ) => {
    setDraft((prev) => ({
      ...prev,
      legal: { ...prev.legal, [key]: !prev.legal[key] },
    }));
  };

  const toggleFeature = (feat: string) => {
    setDraft((prev) => ({
      ...prev,
      features: prev.features.includes(feat)
        ? prev.features.filter((f) => f !== feat)
        : [...prev.features, feat],
    }));
  };

  const toggleDate = (iso: string) => {
    setDraft((prev) => ({
      ...prev,
      booked: prev.booked.includes(iso)
        ? prev.booked.filter((d) => d !== iso)
        : [...prev.booked, iso].sort(),
    }));
  };

  async function handlePhotoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const res = await api.uploadPhoto(file);
        urls.push(res.url);
      }
      setDraft((prev) => ({ ...prev, photos: [...prev.photos, ...urls] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al subir foto');
    } finally {
      setUploading(false);
    }
  }

  async function handleVideoUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const file = files[0];
    setVideoProgress(1);
    setError('');
    try {
      const res = await api.uploadVideoDirect(file, (pct) =>
        setVideoProgress(pct)
      );
      setDraft((prev) => ({ ...prev, videos: [...prev.videos, res.url] }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al subir el video');
    } finally {
      setVideoProgress(null);
    }
  }

  async function handleSave() {
    if (!draft.name.trim()) {
      setStep(0);
      setError('Escribí un nombre para la propiedad antes de guardar.');
      return;
    }
    // Si el usuario pegó una URL de foto o video pero olvidó tocar "Agregar/Sumar", la incluimos igual
    const payload: Property = {
      ...draft,
      photos:
        photoUrl.trim() && !draft.photos.includes(photoUrl.trim())
          ? [...draft.photos, photoUrl.trim()]
          : draft.photos,
      videos:
        videoUrl.trim() && !draft.videos.includes(videoUrl.trim())
          ? [...draft.videos, videoUrl.trim()]
          : draft.videos,
    };
    setSaving(true);
    setError('');
    try {
      const saved = isNew
        ? await api.createProperty(payload)
        : await api.updateProperty(payload.id, payload);
      setPhotoUrl('');
      setVideoUrl('');
      onSaved(saved);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('¿Seguro que querés eliminar esta propiedad?')) return;
    setSaving(true);
    try {
      await api.deleteProperty(draft.id);
      onDeleted?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo eliminar');
    } finally {
      setSaving(false);
    }
  }

  const CurrentStep = STEPS[step];

  return (
    <div className="max-w-2xl mx-auto pb-24">
      {/* Cabecera fija simple */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h1 className="text-xl font-bold text-verde">
            {isNew ? 'Nueva propiedad' : 'Editar propiedad'}
          </h1>
          <p className="text-xs text-piedra">
            Paso {step + 1} de {STEPS.length}: <strong>{CurrentStep.title}</strong> —{' '}
            {CurrentStep.hint}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm font-semibold text-verde border border-verde rounded-xl px-3 py-1.5 cursor-pointer"
        >
          Salir
        </button>
      </div>

      {/* Barra de progreso visual */}
      <div className="w-full h-2 bg-piedra/25 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-cobre transition-all duration-300"
          style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
        />
      </div>

      {/* Subventanas tocables (scroll horizontal en celular) */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4">
        {STEPS.map((s) => {
          const Icon = s.icon;
          const active = s.id === step;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                active
                  ? 'bg-verde text-blanco border-verde'
                  : 'bg-blanco text-grafito border-piedra/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {s.id + 1}. {s.title}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-alerta/10 border border-alerta text-alerta rounded-xl p-3 text-sm mb-4">
          {error}
        </div>
      )}

      {/* Cuerpo de la subventana actual */}
      <div className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
        {step === 0 && (
          <>
            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                Nombre / Título de la propiedad *
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                placeholder="Ej. Casa + 2 Deptos · Calle 34 N° 619"
                value={draft.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-verde mb-1.5">
                División (color identificatorio)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DIVISION_LIST.map((divId) => {
                  const theme = DIVISIONS[divId];
                  const active = normalizeCategory(draft.category) === divId;
                  return (
                    <button
                      key={divId}
                      type="button"
                      onClick={() => selectDivision(divId)}
                      className={`flex items-center gap-2 p-3 rounded-xl border text-left text-xs font-bold cursor-pointer transition-all ${
                        active ? theme.chipActiveClass : theme.chipInactiveClass
                      }`}
                    >
                      <span
                        className={`w-3 h-3 rounded-full shrink-0 ${
                          active ? 'bg-white' : theme.dotClass
                        }`}
                      />
                      <span>{theme.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-piedra mt-1">
                {activeDivision.subtitle}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                Tipo de inmueble ({activeDivision.shortLabel})
              </label>
              <select
                className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                value={draft.subType}
                onChange={(e) =>
                  update('subType', e.target.value as PropertySubType)
                }
              >
                {activeDivision.subtypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-verde mb-1.5">
                ¿Para qué operación está disponible?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['venta', 'alquiler', 'ambas'] as OperationType[]).map(
                  (op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => update('op', op)}
                      className={`py-3 px-2 rounded-xl text-sm font-semibold border cursor-pointer ${
                        draft.op === op
                          ? 'bg-verde text-blanco border-verde'
                          : 'bg-arena/60 text-grafito border-piedra/40'
                      }`}
                    >
                      {OP_LABELS[op]}
                    </button>
                  )
                )}
              </div>
            </div>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-arena/60 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 accent-cobre"
                checked={draft.banner}
                onChange={(e) => update('banner', e.target.checked)}
              />
              <span className="text-sm font-medium">
                Destacar como <strong>&quot;Oportunidad para inversores&quot;</strong>
              </span>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl bg-arena/60 cursor-pointer">
              <input
                type="checkbox"
                className="w-5 h-5 accent-verde"
                checked={draft.published}
                onChange={(e) => update('published', e.target.checked)}
              />
              <span className="text-sm font-medium">
                Visible en la web pública
              </span>
            </label>
          </>
        )}

        {step === 1 && (
          <>
            {draft.op !== 'alquiler' && (
              <div className="p-3.5 rounded-xl bg-arena/50 space-y-3">
                <h2 className="font-bold text-verde text-sm">Precio de Venta</h2>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Monto
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      placeholder="Ej. 60000"
                      value={draft.salePrice ?? ''}
                      onChange={(e) => update('salePrice', toNum(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Moneda
                    </label>
                    <select
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      value={draft.saleCur}
                      onChange={(e) =>
                        update('saleCur', e.target.value as Currency)
                      }
                    >
                      <option value="USD">USD</option>
                      <option value="ARS">ARS</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {draft.op !== 'venta' && (
              <div className="p-3.5 rounded-xl bg-arena/50 space-y-3">
                <h2 className="font-bold text-verde text-sm">
                  Precio de Alquiler
                </h2>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Monto (dejá vacío para &quot;Consultar&quot;)
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      placeholder="Ej. 80000"
                      value={draft.rentPrice ?? ''}
                      onChange={(e) => update('rentPrice', toNum(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Moneda
                    </label>
                    <select
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      value={draft.rentCur}
                      onChange={(e) =>
                        update('rentCur', e.target.value as Currency)
                      }
                    >
                      <option value="ARS">ARS</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Por unidad
                    </label>
                    <select
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      value={draft.rentUnit}
                      onChange={(e) =>
                        update('rentUnit', e.target.value as RentUnit)
                      }
                    >
                      <option value="día">Por día</option>
                      <option value="semana">Por semana</option>
                      <option value="quincena">Por quincena</option>
                      <option value="mes">Por mes</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-verde mb-1">
                      Máx. huéspedes
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                      placeholder="Ej. 6"
                      value={draft.guests ?? ''}
                      onChange={(e) => update('guests', toNum(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                Dirección
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                placeholder="Ej. Calle 34 N° 619"
                value={draft.address}
                onChange={(e) => update('address', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-verde mb-1">
                  Localidad
                </label>
                <input
                  className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                  placeholder="Ej. Santa Teresita"
                  value={draft.locality}
                  onChange={(e) => update('locality', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-verde mb-1">
                  Provincia
                </label>
                <input
                  className="w-full rounded-xl border border-piedra/60 p-3 text-base bg-white"
                  placeholder="Buenos Aires"
                  value={draft.province}
                  onChange={(e) => update('province', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Sup. total (m²)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.totalAreaM2 ?? ''}
                  onChange={(e) => update('totalAreaM2', toNum(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Sup. cubierta (m²)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.coveredAreaM2 ?? ''}
                  onChange={(e) => update('coveredAreaM2', toNum(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Ambientes
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.rooms ?? ''}
                  onChange={(e) => update('rooms', toNum(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Dormitorios
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.bedrooms ?? ''}
                  onChange={(e) => update('bedrooms', toNum(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Baños
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.bathrooms ?? ''}
                  onChange={(e) => update('bathrooms', toNum(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Cocheras
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.garages ?? ''}
                  onChange={(e) => update('garages', toNum(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Estado general
                </label>
                <select
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.condition || 'Muy bueno'}
                  onChange={(e) =>
                    update('condition', e.target.value as GeneralCondition)
                  }
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Orientación
                </label>
                <input
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  placeholder="Ej. Norte / Sur"
                  value={draft.orientation || ''}
                  onChange={(e) => update('orientation', e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <h2 className="text-sm font-bold text-verde mb-2">
                Servicios (tocá para activar)
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['agua', 'Agua'],
                    ['gas', 'Gas natural'],
                    ['electricidad', 'Electricidad'],
                    ['cloacas', 'Cloacas'],
                    ['internet', 'Internet'],
                    ['pavimento', 'Pavimento'],
                    ['alumbradoPublico', 'Alumbrado público'],
                  ] as const
                ).map(([key, label]) => {
                  const on = draft.services[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleService(key)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-sm font-medium cursor-pointer ${
                        on
                          ? 'bg-verde text-blanco border-verde'
                          : 'bg-arena/50 text-grafito border-piedra/40'
                      }`}
                    >
                      <span>{label}</span>
                      {on && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-verde mb-2">Comodidades</h2>
              <div className="flex flex-wrap gap-2">
                {QUICK_FEATURES.map((f) => {
                  const on = draft.features.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => toggleFeature(f)}
                      className={`px-3 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                        on
                          ? 'bg-cobre text-white border-cobre'
                          : 'bg-white text-grafito border-piedra/50'
                      }`}
                    >
                      {on ? '✓ ' : '+ '}
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                Descripción pública
              </label>
              <textarea
                rows={6}
                className="w-full rounded-xl border border-piedra/60 p-3 text-sm bg-white"
                placeholder="Contá los detalles de la propiedad..."
                value={draft.description}
                onChange={(e) => update('description', e.target.value)}
              />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <p className="text-xs text-piedra bg-arena rounded-xl p-3">
              Estos campos corresponden a la <strong>Planilla de Tasación de Arqeterra Bienes Raíces</strong>. Los datos del propietario y tasación son <strong>privados</strong> y no se muestran en la web pública.
            </p>

            <div>
              <h2 className="text-sm font-bold text-verde mb-2">
                Aspectos legales
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['escritura', 'Escritura'],
                    ['planoAprobado', 'Plano aprobado'],
                    ['reglamentoCopropiedad', 'Reglamento coprop.'],
                    ['aptoCredito', 'Apto crédito'],
                    ['hipoteca', 'Hipoteca'],
                    ['embargos', 'Embargos'],
                    ['sucesion', 'Sucesión'],
                  ] as const
                ).map(([key, label]) => {
                  const on = draft.legal[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleLegal(key)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        on
                          ? 'bg-verde text-blanco border-verde'
                          : 'bg-arena/50 text-grafito border-piedra/40'
                      }`}
                    >
                      <span>{label}</span>
                      {on && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-arena">
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Propietario (interno)
                </label>
                <input
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.appraisal?.propietarioNombre || ''}
                  onChange={(e) =>
                    update('appraisal', {
                      ...draft.appraisal,
                      propietarioNombre: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Teléfono propietario
                </label>
                <input
                  type="tel"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.appraisal?.propietarioTelefono || ''}
                  onChange={(e) =>
                    update('appraisal', {
                      ...draft.appraisal,
                      propietarioTelefono: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Valor publicación recomendado (USD)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.appraisal?.valorPublicacionRecomendado ?? ''}
                  onChange={(e) =>
                    update('appraisal', {
                      ...draft.appraisal,
                      valorPublicacionRecomendado: toNum(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-verde mb-1">
                  Valor estimado de cierre (USD)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                  value={draft.appraisal?.valorEstimadoCierre ?? ''}
                  onChange={(e) =>
                    update('appraisal', {
                      ...draft.appraisal,
                      valorEstimadoCierre: toNum(e.target.value),
                    })
                  }
                />
              </div>
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-cobre rounded-2xl p-5 bg-arena/40 cursor-pointer text-center">
              <Upload className="w-6 h-6 text-cobre" />
              <span className="font-semibold text-sm text-verde">
                {uploading
                  ? 'Subiendo fotos...'
                  : 'Tocá para subir fotos desde el celular'}
              </span>
              <span className="text-xs text-piedra">
                Podés elegir varias a la vez (JPG, PNG o WebP)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files)}
              />
            </label>

            <div className="flex gap-2">
              <input
                className="flex-1 rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                placeholder="O pegá una URL de foto"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={() => {
                  if (!photoUrl.trim()) return;
                  update('photos', [...draft.photos, photoUrl.trim()]);
                  setPhotoUrl('');
                }}
                className="bg-verde text-blanco text-sm font-semibold px-4 rounded-xl cursor-pointer"
              >
                Agregar
              </button>
            </div>

            {draft.photos.length > 0 && (
              <p className="text-xs text-piedra">
                Tocá cualquier foto para <strong>agrandarla</strong> y revisar los detalles antes de borrar o dejarla publicada.
              </p>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {draft.photos.map((url, idx) => (
                <div key={`${url}-${idx}`} className="relative aspect-square group">
                  <button
                    type="button"
                    onClick={() => setZoomIdx(idx)}
                    className="w-full h-full block rounded-xl overflow-hidden cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-cobre"
                    title="Tocá para agrandar la foto"
                  >
                    <img
                      src={url}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 bg-black/65 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                      <ZoomIn className="w-3 h-3" />#{idx + 1}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        'photos',
                        draft.photos.filter((_, i) => i !== idx)
                      )
                    }
                    className="absolute top-1 right-1 bg-alerta text-white w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer shadow"
                    title="Eliminar foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Lightbox / Vista ampliada para distinguir fotos parecidas */}
            {zoomIdx !== null && draft.photos[zoomIdx] && (
              <div
                className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-between p-4"
                onClick={() => setZoomIdx(null)}
              >
                <div
                  className="w-full max-w-3xl flex items-center justify-between text-white"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-sm font-semibold">
                    Foto {zoomIdx + 1} de {draft.photos.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomIdx(null)}
                    className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-3 py-1.5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Cerrar
                  </button>
                </div>

                <div
                  className="relative flex-1 w-full max-w-4xl flex items-center justify-center my-3 min-h-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={draft.photos[zoomIdx]}
                    alt={`Foto ampliada ${zoomIdx + 1}`}
                    className="max-h-[72vh] max-w-full object-contain rounded-xl shadow-2xl"
                  />
                </div>

                <div
                  className="w-full max-w-3xl flex flex-wrap items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={zoomIdx === 0}
                      onClick={() => setZoomIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                      className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 disabled:opacity-35 text-white px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Anterior
                    </button>
                    <button
                      type="button"
                      disabled={zoomIdx >= draft.photos.length - 1}
                      onClick={() =>
                        setZoomIdx((i) =>
                          i !== null && i < draft.photos.length - 1 ? i + 1 : i
                        )
                      }
                      className="inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 disabled:opacity-35 text-white px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      Siguiente
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const nextPhotos = draft.photos.filter((_, i) => i !== zoomIdx);
                      update('photos', nextPhotos);
                      if (nextPhotos.length === 0) setZoomIdx(null);
                      else if (zoomIdx >= nextPhotos.length) setZoomIdx(nextPhotos.length - 1);
                    }}
                    className="inline-flex items-center gap-1.5 bg-alerta hover:bg-red-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar esta foto
                  </button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-arena space-y-3">
              <div>
                <h3 className="text-sm font-bold text-verde">
                  Videos (esquema híbrido liviano)
                </h3>
                <p className="text-xs text-piedra">
                  Subí un video corto directo desde tu celular (Cloudinary) o pegá un link de YouTube / YouTube Shorts (recomendado para SEO y peso 0).
                </p>
              </div>

              {/* Opción A: Subida directa desde el celular a Cloudinary */}
              <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-verde/50 rounded-2xl p-4 bg-arena/35 cursor-pointer text-center">
                <Video className="w-6 h-6 text-verde" />
                <span className="font-semibold text-sm text-verde">
                  {videoProgress !== null
                    ? `Subiendo video... ${videoProgress}%`
                    : 'Subir video desde el celular (Cloudinary)'}
                </span>
                <span className="text-[11px] text-piedra">
                  MP4, MOV o WebM — se comprime automático sin cargar el servidor
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/quicktime,video/webm"
                  className="hidden"
                  disabled={videoProgress !== null}
                  onChange={(e) => {
                    handleVideoUpload(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>

              {videoProgress !== null && (
                <div className="w-full h-2.5 bg-piedra/25 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-verde transition-all duration-200"
                    style={{ width: `${videoProgress}%` }}
                  />
                </div>
              )}

              {error && (
                <div className="bg-alerta/10 border border-alerta text-alerta rounded-xl p-3 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Opción B: Pegar link de YouTube / YouTube Shorts */}
              <div className="flex gap-2">
                <input
                  className="flex-1 rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                  placeholder="Pegá link de YouTube, Shorts o MP4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!videoUrl.trim()) return;
                    update('videos', [...draft.videos, videoUrl.trim()]);
                    setVideoUrl('');
                  }}
                  className="bg-verde text-blanco text-sm font-semibold px-4 rounded-xl cursor-pointer"
                >
                  Sumar
                </button>
              </div>

              {draft.videos.map((v, idx) => {
                const info = parseVideoUrl(v);
                const badge =
                  info.kind === 'youtube-short'
                    ? 'YouTube Short'
                    : info.kind === 'youtube'
                      ? 'YouTube'
                      : info.kind === 'direct'
                        ? 'Video directo'
                        : 'Enlace';
                return (
                  <div
                    key={`${v}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-arena rounded-xl px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0 bg-verde text-blanco font-semibold px-2 py-0.5 rounded-md text-[10px]">
                        {badge}
                      </span>
                      <span className="truncate">{v}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        update(
                          'videos',
                          draft.videos.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-alerta font-bold shrink-0 cursor-pointer"
                    >
                      Quitar
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <p className="text-xs text-piedra">
              Tocá cualquier día para marcarlo como{' '}
              <strong className="text-alerta">Reservado</strong> o volver a{' '}
              <strong className="text-verde">Disponible</strong>.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SEASON_MONTHS.map(({ y, m }) => {
                const offset = (new Date(y, m, 1).getDay() + 6) % 7;
                const days = new Date(y, m + 1, 0).getDate();
                return (
                  <div key={`${y}-${m}`}>
                    <h3 className="font-bold text-verde text-sm mb-1.5">
                      {MONTH_NAMES[m]} {y}
                    </h3>
                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-piedra mb-1">
                      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                        <span key={i}>{d}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: offset }).map((_, i) => (
                        <span key={`e-${i}`} />
                      ))}
                      {Array.from({ length: days }, (_, i) => {
                        const d = i + 1;
                        const k = isoDate(y, m, d);
                        const booked = draft.booked.includes(k);
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => toggleDate(k)}
                            className={`aspect-square rounded-lg text-xs font-semibold border cursor-pointer ${
                              booked
                                ? 'bg-[#EBCFC6] text-[#7A2E22] line-through border-[#EBCFC6]'
                                : 'bg-white text-grafito border-[#DCD2BF]'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Botón eliminar si es edición */}
      {!isNew && (
        <div className="mt-4 text-right">
          <button
            type="button"
            onClick={handleDelete}
            className="text-xs font-semibold text-alerta hover:underline cursor-pointer"
          >
            Eliminar esta propiedad
          </button>
        </div>
      )}

      {/* Barra inferior fija pensada para pulgar en celular */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-blanco/95 backdrop-blur border-t border-piedra/30 p-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-verde text-verde font-semibold text-sm disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="flex-1 inline-flex items-center justify-center gap-1 bg-verde text-blanco font-semibold py-2.5 px-4 rounded-xl text-sm cursor-pointer"
            >
              Siguiente ({STEPS[step + 1].title})
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : null}

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 bg-cobre hover:bg-cobre-claro text-white font-semibold py-2.5 px-4 rounded-xl text-sm cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
