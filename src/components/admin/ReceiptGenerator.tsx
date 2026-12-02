'use client';

import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  FileText,
  Plus,
  Printer,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { Currency, Property } from '@/types/property';
import { api } from '@/lib/api-client';
import {
  addDays,
  buildWhatsAppUrl,
  formatDateAr,
  formatMoney,
  fullAddress,
  isoDate,
  nightsBetween,
} from '@/lib/format';
import {
  formatLongSpanishDate,
  numberToSpanishWords,
} from '@/lib/number-words';

type DocType = 'sena' | 'reserva';

interface GuestRow {
  name: string;
  dni: string;
}

export default function ReceiptGenerator({
  property,
  whatsapp,
  onClose,
  onBookedChange,
}: {
  property: Property;
  whatsapp: string;
  onClose: () => void;
  onBookedChange: (booked: string[]) => void;
}) {
  const todayIso = useMemo(() => {
    const d = new Date();
    return isoDate(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const [docType, setDocType] = useState<DocType>('sena');
  const [issueDate, setIssueDate] = useState(todayIso);
  const [holderName, setHolderName] = useState('');
  const [holderPhone, setHolderPhone] = useState('');
  const [addressText, setAddressText] = useState(fullAddress(property));
  const [locality, setLocality] = useState(property.locality || 'Santa Teresita');
  const [province, setProvince] = useState(property.province || 'Buenos Aires');

  const [checkIn, setCheckIn] = useState('2026-12-06');
  const [checkOut, setCheckOut] = useState('2026-12-09');
  const [currency, setCurrency] = useState<Currency>(property.rentCur || 'ARS');

  const initialNights = Math.max(1, nightsBetween('2026-12-06', '2026-12-09'));
  const [stayAmount, setStayAmount] = useState<number>(
    property.rentPrice ? property.rentPrice * initialNights : 240000
  );
  const [cleaningFee, setCleaningFee] = useState<number>(10000);
  const [depositAmount, setDepositAmount] = useState<number>(100000);

  const [organizerName, setOrganizerName] = useState('Acuña Velázquez Jorge');
  const [organizerRole, setOrganizerRole] = useState(
    'Martillero Público y Corredor Inmobiliario'
  );

  const [guests, setGuests] = useState<GuestRow[]>([
    { name: '', dni: '' },
  ]);

  const [blocking, setBlocking] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState('');

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(0, nightsBetween(checkIn, checkOut));
  }, [checkIn, checkOut]);

  function handleDateChange(newIn: string, newOut: string) {
    setCheckIn(newIn);
    setCheckOut(newOut);
    if (newIn && newOut && property.rentPrice) {
      const n = nightsBetween(newIn, newOut);
      if (n > 0) setStayAmount(n * property.rentPrice);
    }
  }

  const totalAmount = (Number(stayAmount) || 0) + (Number(cleaningFee) || 0);
  const balanceAmount = Math.max(0, totalAmount - (Number(depositAmount) || 0));

  const currencyWord = currency === 'USD' ? 'DÓLARES' : 'PESOS';
  const depositWords = `${currencyWord} ${numberToSpanishWords(depositAmount)}`;

  const validGuests = guests.filter((g) => g.name.trim() || g.dni.trim());

  async function handleBlockDates() {
    if (!checkIn || !checkOut || nights <= 0) {
      alert('Elegí fechas válidas de ingreso y egreso.');
      return;
    }
    setBlocking(true);
    setBlockedMsg('');
    try {
      const toAdd: string[] = [];
      for (let k = checkIn; k < checkOut; k = addDays(k, 1)) {
        toAdd.push(k);
      }
      const merged = Array.from(new Set([...property.booked, ...toAdd])).sort();
      await api.updateProperty(property.id, { booked: merged });
      onBookedChange(merged);
      setBlockedMsg(
        `Listo: se marcaron ${toAdd.length} noches como reservadas en el almanaque.`
      );
    } catch {
      alert('No se pudieron bloquear las fechas en el almanaque.');
    } finally {
      setBlocking(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  async function handleSend() {
    const title =
      docType === 'sena' ? 'COMPROBANTE DE SEÑA' : 'COMPROBANTE DE RESERVA';
    const lines =
      docType === 'sena'
        ? [
            `*${title}* — ${locality.toUpperCase()}`,
            `Fecha: ${formatLongSpanishDate(issueDate)}`,
            `Titular: ${holderName || 'A confirmar'}`,
            `Alojamiento: ${addressText}`,
            `Ingreso: ${formatDateAr(checkIn)} | Egreso: ${formatDateAr(checkOut)} (${nights} ${nights === 1 ? 'noche' : 'noches'})`,
            `---`,
            `Estadía: ${formatMoney(stayAmount, currency)}`,
            `Limpieza: ${formatMoney(cleaningFee, currency)}`,
            `*Total acordado:* ${formatMoney(totalAmount, currency)}`,
            `Seña entregada: ${formatMoney(depositAmount, currency)} (${depositWords})`,
            `*Saldo pendiente:* ${formatMoney(balanceAmount, currency)}`,
            `---`,
            `${organizerName} · ${organizerRole}`,
            `Arqueterra Bienes Raíces`,
          ]
        : [
            `*${title}* — ${locality} · Provincia de ${province}`,
            `Titular: ${holderName || 'A confirmar'}`,
            `Alojamiento: ${addressText}`,
            `Ingreso: ${formatDateAr(checkIn)} | Egreso: ${formatDateAr(checkOut)} (${nights} ${nights === 1 ? 'noche' : 'noches'})`,
            ...(validGuests.length > 0
              ? [
                  `---`,
                  `*Huéspedes declarados:*`,
                  ...validGuests.map(
                    (g) => `• ${g.name || '-'} (DNI ${g.dni || '-'})`
                  ),
                ]
              : []),
            `---`,
            `Estadía: ${formatMoney(stayAmount, currency)}`,
            `Limpieza: ${formatMoney(cleaningFee, currency)}`,
            `*TOTAL:* ${formatMoney(totalAmount, currency)}`,
            `---`,
            `${organizerName} · ${organizerRole}`,
            `Arqueterra Bienes Raíces`,
          ];

    const text = lines.join('\n');
    const targetPhone = holderPhone.replace(/\D/g, '') || whatsapp;

    if (!holderPhone && navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        // fallback WhatsApp
      }
    }
    window.open(buildWhatsAppUrl(targetPhone, text), '_blank');
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-14">
      {/* Cabecera (no se imprime) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-verde">
            Generador de Comprobantes
          </h1>
          <p className="text-xs text-piedra">{property.name}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 border border-verde text-verde font-semibold text-sm px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <X className="w-4 h-4" />
          Volver al Admin
        </button>
      </div>

      {/* Selector de tipo de documento (no se imprime) */}
      <div className="no-print grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setDocType('sena')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
            docType === 'sena'
              ? 'bg-verde text-blanco border-verde shadow-sm'
              : 'bg-blanco text-grafito border-piedra/40'
          }`}
        >
          <FileText className="w-4 h-4" />
          Comprobante de Seña
        </button>
        <button
          type="button"
          onClick={() => setDocType('reserva')}
          className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-bold border cursor-pointer transition-colors ${
            docType === 'reserva'
              ? 'bg-verde text-blanco border-verde shadow-sm'
              : 'bg-blanco text-grafito border-piedra/40'
          }`}
        >
          <FileText className="w-4 h-4" />
          Comprobante de Reserva
        </button>
      </div>

      {/* Formulario móvil claro (no se imprime) */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bloque 1: Titular y fechas */}
        <div className="bg-blanco rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-verde">1. Titular y estadía</h2>
          <div>
            <label className="block text-xs font-semibold text-verde mb-1">
              Titular de la reserva
            </label>
            <input
              className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
              placeholder="Ej. Rocío Belén Vivas"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                WhatsApp del cliente (opcional)
              </label>
              <input
                type="tel"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                placeholder="54911..."
                value={holderPhone}
                onChange={(e) => setHolderPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Fecha del comprobante
              </label>
              <input
                type="date"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-verde mb-1">
              Dirección del alojamiento
            </label>
            <input
              className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
              value={addressText}
              onChange={(e) => setAddressText(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Localidad
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Provincia
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={province}
                onChange={(e) => setProvince(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Ingreso
              </label>
              <input
                type="date"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={checkIn}
                onChange={(e) => handleDateChange(e.target.value, checkOut)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Egreso
              </label>
              <input
                type="date"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={checkOut}
                onChange={(e) => handleDateChange(checkIn, e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Bloque 2: Importes y Organizador */}
        <div className="bg-blanco rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-verde">
            2. Detalle económico y firmas
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-verde mb-1">
                Valor de la estadía ({nights} noches)
              </label>
              <input
                type="number"
                inputMode="numeric"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={stayAmount}
                onChange={(e) => setStayAmount(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Moneda
              </label>
              <select
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
              >
                <option value="ARS">ARS ($)</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Limpieza
              </label>
              <input
                type="number"
                inputMode="numeric"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={cleaningFee}
                onChange={(e) => setCleaningFee(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Seña entregada
              </label>
              <input
                type="number"
                inputMode="numeric"
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="bg-arena rounded-xl p-2.5 text-xs flex justify-between font-semibold">
            <span>Total: {formatMoney(totalAmount, currency)}</span>
            <span className="text-verde">
              Saldo: {formatMoney(balanceAmount, currency)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Organizador y coordinador
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-verde mb-1">
                Profesión / Cargo
              </label>
              <input
                className="w-full rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                value={organizerRole}
                onChange={(e) => setOrganizerRole(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bloque 3: Huéspedes declarados (solo cuando es Comprobante de Reserva, no se imprime) */}
      {docType === 'reserva' && (
        <div className="no-print bg-blanco rounded-2xl p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-verde">
              3. Huéspedes declarados
            </h2>
            <button
              type="button"
              onClick={() => setGuests((g) => [...g, { name: '', dni: '' }])}
              className="inline-flex items-center gap-1 bg-verde text-blanco text-xs font-semibold px-3 py-1.5 rounded-xl cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar huésped
            </button>
          </div>
          {guests.map((g, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="col-span-6 rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                placeholder="Nombre y apellido"
                value={g.name}
                onChange={(e) =>
                  setGuests((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, name: e.target.value } : row
                    )
                  )
                }
              />
              <input
                className="col-span-5 rounded-xl border border-piedra/60 p-2.5 text-sm bg-white"
                placeholder="DNI (ej. 40.183.758)"
                value={g.dni}
                onChange={(e) =>
                  setGuests((prev) =>
                    prev.map((row, i) =>
                      i === idx ? { ...row, dni: e.target.value } : row
                    )
                  )
                }
              />
              <button
                type="button"
                onClick={() =>
                  setGuests((prev) =>
                    prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                  )
                }
                className="col-span-1 flex items-center justify-center text-alerta p-2 cursor-pointer"
                title="Quitar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Barra de acciones (Imprimir/PDF, Enviar, Bloquear en almanaque) */}
      <div className="no-print flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handlePrint}
          className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-verde hover:bg-verde-oscuro text-blanco font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors"
        >
          <Printer className="w-4 h-4" />
          Imprimir / Guardar PDF
        </button>
        <button
          type="button"
          onClick={handleSend}
          className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 bg-cobre hover:bg-cobre-claro text-white font-bold py-3 px-4 rounded-xl cursor-pointer transition-colors"
        >
          <Share2 className="w-4 h-4" />
          Enviar por WhatsApp
        </button>
        <button
          type="button"
          disabled={blocking}
          onClick={handleBlockDates}
          className="inline-flex items-center justify-center gap-2 bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] font-bold py-3 px-4 rounded-xl cursor-pointer text-sm"
        >
          <CalendarCheck className="w-4 h-4" />
          {blocking ? 'Marcando...' : 'Bloquear en almanaque'}
        </button>
      </div>

      {blockedMsg && (
        <p className="no-print text-xs font-semibold text-[#166534] bg-[#DCFCE7] border border-[#86EFAC] rounded-xl p-3">
          {blockedMsg}
        </p>
      )}

      {/* =========================================================
          VISTA PREVIA OFICIAL A4 (ESTO ES LO QUE SE IMPRIME / PDF)
          ========================================================= */}
      <div className="print-sheet bg-white text-[#1f2937] rounded-2xl shadow-md border border-piedra/30 p-6 sm:p-10">
        {docType === 'sena' ? (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#1E4D3F]">
                COMPROBANTE DE SEÑA
              </h2>
              <p className="text-xs tracking-[0.15em] uppercase text-[#6B7280] mt-1">
                RESERVA DE ALOJAMIENTO · {locality.toUpperCase()}
              </p>
            </div>

            <p>
              <strong>Fecha:</strong> {formatLongSpanishDate(issueDate)}
            </p>

            <p>
              Se deja constancia de la recepción de{' '}
              <strong>
                {depositWords} ({formatMoney(depositAmount, currency)})
              </strong>
              , en concepto de <strong>seña a cuenta de la estadía</strong>,
              importe que será descontado del precio total acordado.
            </p>

            <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
              <tbody>
                <tr>
                  <td className="bg-[#EEF3EE] font-semibold p-2.5 border border-[#D1D5DB] w-2/5">
                    Titular de la reserva
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {holderName || '______________________________'}
                  </td>
                </tr>
                <tr>
                  <td className="bg-[#EEF3EE] font-semibold p-2.5 border border-[#D1D5DB]">
                    Alojamiento
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">{addressText}</td>
                </tr>
                <tr>
                  <td className="bg-[#EEF3EE] font-semibold p-2.5 border border-[#D1D5DB]">
                    Ingreso
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {formatDateAr(checkIn)}
                  </td>
                </tr>
                <tr>
                  <td className="bg-[#EEF3EE] font-semibold p-2.5 border border-[#D1D5DB]">
                    Egreso
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {formatDateAr(checkOut)}
                  </td>
                </tr>
                <tr>
                  <td className="bg-[#EEF3EE] font-semibold p-2.5 border border-[#D1D5DB]">
                    Duración
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {nights} {nights === 1 ? 'noche' : 'noches'}
                  </td>
                </tr>
              </tbody>
            </table>

            <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
              <thead>
                <tr>
                  <th
                    colSpan={2}
                    className="bg-[#EEF3EE] text-left font-bold p-2.5 border border-[#D1D5DB]"
                  >
                    Detalle económico
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    Valor de la estadía
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB] text-right">
                    {formatMoney(stayAmount, currency)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 border border-[#D1D5DB]">Limpieza</td>
                  <td className="p-2.5 border border-[#D1D5DB] text-right">
                    {formatMoney(cleaningFee, currency)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 border border-[#D1D5DB] font-bold">
                    Total acordado
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB] text-right font-bold">
                    {formatMoney(totalAmount, currency)}
                  </td>
                </tr>
                <tr>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    Seña entregada (a descontar)
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB] text-right">
                    {formatMoney(depositAmount, currency)}
                  </td>
                </tr>
                <tr className="bg-[#EEF3EE] font-bold">
                  <td className="p-2.5 border border-[#D1D5DB]">
                    Saldo pendiente
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB] text-right">
                    {formatMoney(balanceAmount, currency)}
                  </td>
                </tr>
              </tbody>
            </table>

            <p>
              La seña se imputa al total acordado y no constituye un importe
              adicional. El saldo pendiente indicado es de{' '}
              <strong>{formatMoney(balanceAmount, currency)}</strong>.
            </p>

            <div className="grid grid-cols-2 gap-10 pt-14 text-xs">
              <div>
                <div className="border-t border-[#1f2937] pt-2">
                  <p className="font-semibold text-sm">
                    {holderName || 'Titular de la reserva'}
                  </p>
                  <p className="text-[#6B7280]">Titular de la reserva</p>
                </div>
              </div>
              <div>
                <div className="border-t border-[#1f2937] pt-2">
                  <p className="font-semibold text-sm">{organizerName}</p>
                  <p className="text-[#6B7280]">Organizador y coordinador</p>
                  <p className="text-[#6B7280]">{organizerRole}</p>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-[#6B7280] pt-4">
              Comprobante confeccionado para constancia de la seña
              correspondiente a la reserva detallada.
            </p>
          </div>
        ) : (
          <div className="space-y-6 text-sm leading-relaxed">
            <div className="text-center pb-3 border-b-2 border-[#B8733A]">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#1E4D3F]">
                COMPROBANTE DE RESERVA
              </h2>
              <p className="text-xs text-[#6B7280] mt-1">
                {locality} · Provincia de {province}
              </p>
            </div>

            <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
              <tbody>
                <tr className="bg-[#F3F4F1]">
                  <td className="font-semibold p-2.5 border border-[#D1D5DB] w-2/5">
                    Titular de la reserva
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {holderName || '______________________________'}
                  </td>
                </tr>
                <tr className="bg-[#F3F4F1]">
                  <td className="font-semibold p-2.5 border border-[#D1D5DB]">
                    Organizador y coordinador
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {organizerName}
                  </td>
                </tr>
                <tr className="bg-[#F3F4F1]">
                  <td className="font-semibold p-2.5 border border-[#D1D5DB]">
                    Profesión
                  </td>
                  <td className="p-2.5 border border-[#D1D5DB]">
                    {organizerRole}
                  </td>
                </tr>
              </tbody>
            </table>

            <div>
              <h3 className="text-xs font-extrabold tracking-wider uppercase text-[#1E4D3F] mb-2">
                DATOS DEL ALOJAMIENTO
              </h3>
              <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
                <tbody>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB] w-2/5 text-[#4B5563]">
                      Dirección
                    </td>
                    <td className="p-2.5 border border-[#D1D5DB]">
                      {addressText}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB] text-[#4B5563]">
                      Ingreso
                    </td>
                    <td className="p-2.5 border border-[#D1D5DB]">
                      {formatDateAr(checkIn)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB] text-[#4B5563]">
                      Egreso
                    </td>
                    <td className="p-2.5 border border-[#D1D5DB]">
                      {formatDateAr(checkOut)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB] text-[#4B5563]">
                      Duración
                    </td>
                    <td className="p-2.5 border border-[#D1D5DB]">
                      {nights} {nights === 1 ? 'noche' : 'noches'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-xs font-extrabold tracking-wider uppercase text-[#1E4D3F] mb-2">
                HUÉSPEDES DECLARADOS
              </h3>
              <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
                <thead>
                  <tr className="bg-[#183A30] text-white">
                    <th className="text-left p-2.5 border border-[#183A30]">
                      Nombre y apellido
                    </th>
                    <th className="text-left p-2.5 border border-[#183A30] w-1/3">
                      DNI
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(validGuests.length > 0
                    ? validGuests
                    : [{ name: holderName || '—', dni: '—' }]
                  ).map((g, i) => (
                    <tr key={i}>
                      <td className="p-2.5 border border-[#D1D5DB]">
                        {g.name || '—'}
                      </td>
                      <td className="p-2.5 border border-[#D1D5DB]">
                        {g.dni || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-xs font-extrabold tracking-wider uppercase text-[#1E4D3F] mb-2">
                DETALLE DE IMPORTES
              </h3>
              <table className="w-full border-collapse border border-[#D1D5DB] text-sm">
                <thead>
                  <tr className="bg-[#183A30] text-white">
                    <th className="text-left p-2.5 border border-[#183A30]">
                      Concepto
                    </th>
                    <th className="text-right p-2.5 border border-[#183A30] w-1/3">
                      Importe
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB]">Estadía</td>
                    <td className="p-2.5 border border-[#D1D5DB] text-right">
                      {formatMoney(stayAmount, currency)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 border border-[#D1D5DB]">Limpieza</td>
                    <td className="p-2.5 border border-[#D1D5DB] text-right">
                      {formatMoney(cleaningFee, currency)}
                    </td>
                  </tr>
                  <tr className="bg-[#EEF3EE] font-bold">
                    <td className="p-2.5 border border-[#D1D5DB]">TOTAL</td>
                    <td className="p-2.5 border border-[#D1D5DB] text-right">
                      {formatMoney(totalAmount, currency)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-xs text-[#4B5563]">
              Este comprobante deja constancia de los datos informados para la
              reserva y de las personas declaradas como huéspedes.
            </p>

            <div className="grid grid-cols-2 gap-10 pt-14 text-center text-xs">
              <div>
                <div className="border-t border-[#1f2937] pt-2">
                  <p className="font-bold text-sm">
                    {holderName || 'Titular de la reserva'}
                  </p>
                  <p className="text-[#6B7280]">Titular de la reserva</p>
                </div>
              </div>
              <div>
                <div className="border-t border-[#1f2937] pt-2">
                  <p className="font-bold text-sm">{organizerName}</p>
                  <p className="text-[#6B7280]">
                    {organizerRole} · Organizador y coordinador
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
