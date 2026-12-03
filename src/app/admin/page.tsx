'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Edit3, ExternalLink, FileText, LogOut, Plus, Settings } from 'lucide-react';
import type { Property, SiteSettings } from '@/types/property';
import { api } from '@/lib/api-client';
import { formatPropertyPrice, OP_LABELS } from '@/lib/format';
import { getDivisionTheme } from '@/lib/divisions';
import PropertyWizard, {
  createEmptyProperty,
} from '@/components/admin/PropertyWizard';
import QuickCalendarModal from '@/components/admin/QuickCalendarModal';
import ReceiptGenerator from '@/components/admin/ReceiptGenerator';

export default function AdminPage() {
  const [logged, setLogged] = useState(false);
  const [pin, setPin] = useState('');
  const [authError, setAuthError] = useState('');

  const [properties, setProperties] = useState<Property[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(false);

  const [editing, setEditing] = useState<{
    prop: Property;
    isNew: boolean;
    step: number;
  } | null>(null);

  const [calendarProp, setCalendarProp] = useState<Property | null>(null);
  const [receiptProp, setReceiptProp] = useState<Property | null>(null);

  const [tab, setTab] = useState<'props' | 'settings'>('props');
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('arq_admin_ok') === '1') {
      setLogged(true);
    }
  }, []);

  useEffect(() => {
    if (!logged) return;
    setLoading(true);
    Promise.all([api.getProperties(true), api.getSettings()])
      .then(([props, cfg]) => {
        setProperties(props);
        setSettings(cfg);
      })
      .finally(() => setLoading(false));
  }, [logged]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      await api.login(pin);
      sessionStorage.setItem('arq_admin_ok', '1');
      setLogged(true);
    } catch {
      setAuthError('PIN incorrecto');
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('arq_admin_ok');
    setLogged(false);
    setPin('');
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const updated = await api.updateSettings(settings);
      setSettings(updated);
      alert('Configuración guardada');
    } catch {
      alert('No se pudo guardar la configuración');
    } finally {
      setSavingSettings(false);
    }
  }

  if (!logged) {
    return (
      <form
        onSubmit={handleLogin}
        className="max-w-sm mx-auto mt-10 bg-blanco rounded-2xl p-6 shadow-sm space-y-4"
      >
        <h1 className="text-2xl font-bold text-verde">Administración</h1>
        <p className="text-sm text-piedra">
          Ingresá tu PIN para cargar propiedades, fotos y reservas desde el
          celular.
        </p>
        <input
          type="password"
          inputMode="numeric"
          placeholder="PIN (por defecto 1234)"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="w-full rounded-xl border border-piedra/60 p-3.5 text-lg tracking-widest bg-white"
          autoFocus
        />
        {authError && <p className="text-sm text-alerta">{authError}</p>}
        <button
          type="submit"
          className="w-full bg-cobre hover:bg-cobre-claro text-white font-semibold py-3 rounded-xl cursor-pointer"
        >
          Entrar
        </button>
      </form>
    );
  }

  if (receiptProp) {
    return (
      <ReceiptGenerator
        property={receiptProp}
        whatsapp={settings?.whatsapp || ''}
        onClose={() => setReceiptProp(null)}
        onBookedChange={(booked) => {
          setProperties((prev) =>
            prev.map((p) => (p.id === receiptProp.id ? { ...p, booked } : p))
          );
          setReceiptProp((prev) => (prev ? { ...prev, booked } : null));
        }}
      />
    );
  }

  if (calendarProp) {
    return (
      <QuickCalendarModal
        property={calendarProp}
        whatsapp={settings?.whatsapp || ''}
        onClose={() => setCalendarProp(null)}
        onBookedChange={(booked) => {
          setProperties((prev) =>
            prev.map((p) => (p.id === calendarProp.id ? { ...p, booked } : p))
          );
          setCalendarProp((prev) => (prev ? { ...prev, booked } : null));
        }}
      />
    );
  }

  if (editing) {
    return (
      <PropertyWizard
        initial={editing.prop}
        isNew={editing.isNew}
        initialStep={editing.step}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          setProperties((prev) =>
            editing.isNew
              ? [saved, ...prev]
              : prev.map((p) => (p.id === saved.id ? saved : p))
          );
          setEditing(null);
        }}
        onDeleted={() => {
          setProperties((prev) => prev.filter((p) => p.id !== editing.prop.id));
          setEditing(null);
        }}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-verde">Panel Admin</h1>
          <p className="text-xs text-piedra">
            Gestioná tus propiedades y reservas en pocos toques
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              setEditing({ prop: createEmptyProperty(), isNew: true, step: 0 })
            }
            className="inline-flex items-center gap-1.5 bg-cobre hover:bg-cobre-claro text-white font-semibold text-sm px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nueva propiedad
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 border border-verde text-verde text-sm font-semibold px-3 py-2.5 rounded-xl cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Salir
          </button>
        </div>
      </div>

      {/* Pestañas */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('props')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'props'
              ? 'bg-verde text-blanco'
              : 'bg-blanco text-grafito'
          }`}
        >
          Propiedades ({properties.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'settings'
              ? 'bg-verde text-blanco'
              : 'bg-blanco text-grafito'
          }`}
        >
          <Settings className="w-4 h-4" />
          Configuración
        </button>
      </div>

      {tab === 'props' ? (
        loading ? (
          <p className="text-piedra text-sm">Cargando propiedades...</p>
        ) : (
          <div className="space-y-3">
            {properties.some((p) => p.id.startsWith('demo-')) && (
              <div className="bg-cobre/10 border border-cobre/40 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-grafito">
                  Hay{' '}
                  <strong>
                    {properties.filter((p) => p.id.startsWith('demo-')).length}{' '}
                    propiedades de ejemplo ([DEMO])
                  </strong>{' '}
                  cargadas para pruebas.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      !confirm(
                        '¿Eliminar todos los ejemplos [DEMO] y dejar solo las propiedades reales?'
                      )
                    )
                      return;
                    await api.removeDemoProperties();
                    setProperties((prev) =>
                      prev.filter((p) => !p.id.startsWith('demo-'))
                    );
                  }}
                  className="bg-alerta text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer"
                >
                  Eliminar ejemplos demo
                </button>
              </div>
            )}
            {properties.map((p) => {
              const theme = getDivisionTheme(p.category);
              return (
              <div
                key={p.id}
                className={`bg-blanco rounded-2xl p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center gap-3 ${theme.borderTopClass}`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-20 h-16 rounded-xl bg-piedra overflow-hidden shrink-0">
                    {p.photos[0] ? (
                      <img
                        src={p.photos[0]}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.badgeClass}`}>
                        {theme.shortLabel}
                      </span>
                      <span className="text-[11px] text-piedra">
                        {p.subType} · {OP_LABELS[p.op]}
                      </span>
                    </div>
                    <h2 className="font-bold text-verde text-sm truncate">
                      {p.name}
                    </h2>
                    <p className="text-xs font-semibold text-cobre mt-0.5">
                      {formatPropertyPrice(p)}
                    </p>
                    <p className="text-[11px] text-piedra">
                      Fotos: {p.photos.length} · Días ocupados: {p.booked.length}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({ prop: p, isNew: false, step: 0 })
                    }
                    className="inline-flex items-center justify-center gap-1 bg-verde text-blanco text-xs font-semibold px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarProp(p)}
                    className="inline-flex items-center justify-center gap-1 bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Almanaque
                  </button>
                  <button
                    type="button"
                    onClick={() => setReceiptProp(p)}
                    className="inline-flex items-center justify-center gap-1 bg-cobre/15 text-cobre border border-cobre/40 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Comprobantes
                  </button>
                  <Link
                    href={`/propiedades/${p.slug}`}
                    className="inline-flex items-center justify-center gap-1 border border-piedra/60 text-grafito text-xs font-semibold px-3 py-2 rounded-xl"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Ver
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        )
      ) : (
        settings && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-blanco rounded-2xl p-5 shadow-sm space-y-4"
          >
            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                WhatsApp de contacto (con código de país, ej. 5491155551234)
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                value={settings.whatsapp}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                Correo electrónico
              </label>
              <input
                type="email"
                className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-verde mb-1">
                PIN de administración
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-3 bg-white"
                value={settings.pin}
                onChange={(e) =>
                  setSettings({ ...settings, pin: e.target.value })
                }
              />
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="bg-cobre hover:bg-cobre-claro text-white font-semibold px-5 py-3 rounded-xl cursor-pointer"
            >
              {savingSettings ? 'Guardando...' : 'Guardar configuración'}
            </button>
          </form>
        )
      )}
    </div>
  );
}
