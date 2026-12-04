import type { Property } from '@/types/property';
import { fullAddress, isoDate, MONTH_NAMES, SEASON_MONTHS } from '@/lib/format';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderCalendarPng(property: Property): Promise<Blob> {
  const width = 1080;
  const height = 1480;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No se pudo inicializar el canvas');

  const bookedSet = new Set(property.booked);
  const logoImg = await loadImage('/assets/logo-propuesta-3.jpg');

  // Fondo arena oficial
  ctx.fillStyle = '#EFE6D6';
  ctx.fillRect(0, 0, width, height);

  // Header verde oscuro Arqeterra
  ctx.fillStyle = '#072621';
  ctx.fillRect(0, 0, width, 150);
  // Borde dorado inferior del header
  ctx.fillStyle = '#D9A44E';
  ctx.fillRect(0, 150, width, 8);

  // Logo #3 en el header
  ctx.save();
  drawRoundedRect(ctx, 48, 30, 90, 90, 18);
  ctx.clip();
  if (logoImg) {
    ctx.drawImage(logoImg, 48, 30, 90, 90);
  } else {
    ctx.fillStyle = '#2F3336';
    ctx.fillRect(48, 30, 90, 90);
  }
  ctx.restore();

  // Wordmark dos tonos: ARQE (blanco) + TERRA (dorado) + centrado abajo — BIENES RAÍCES —
  ctx.font = '600 44px Montserrat, Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const arqeText = 'A R Q E ';
  const terraText = 'T E R R A';
  ctx.fillStyle = '#FFFCF6';
  ctx.fillText(arqeText, 162, 78);
  const arqeW = ctx.measureText(arqeText).width;
  ctx.fillStyle = '#D9A44E';
  ctx.fillText(terraText, 162 + arqeW, 78);
  const totalBrandW = arqeW + ctx.measureText(terraText).width;

  // Subtítulo centrado con líneas doradas a ambos lados
  ctx.font = '500 18px Montserrat, Inter, system-ui, sans-serif';
  const subText = 'B I E N E S   R A Í C E S';
  const subW = ctx.measureText(subText).width;
  const subStart = 162 + (totalBrandW - subW) / 2;
  ctx.fillStyle = '#FFFCF6';
  ctx.fillText(subText, subStart, 114);
  ctx.strokeStyle = '#D9A44E';
  ctx.lineWidth = 2;
  if (subStart - 174 > 12) {
    ctx.beginPath();
    ctx.moveTo(162, 108);
    ctx.lineTo(subStart - 12, 108);
    ctx.moveTo(subStart + subW + 12, 108);
    ctx.lineTo(162 + totalBrandW, 108);
    ctx.stroke();
  }

  // Tarjeta blanca central
  const cardX = 36;
  const cardY = 186;
  const cardW = width - 72;
  const cardH = height - 252;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fillStyle = '#FFFCF6';
  ctx.fill();

  // Título propiedad y dirección
  ctx.fillStyle = '#1E4D3F';
  ctx.font = '800 30px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(property.name.slice(0, 52), cardX + 36, cardY + 56);

  ctx.fillStyle = '#7A7265';
  ctx.font = '500 20px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(fullAddress(property).slice(0, 72), cardX + 36, cardY + 88);

  // Leyenda visual (Libre verde / Reservado rojo tachado)
  const legY = cardY + 112;
  drawRoundedRect(ctx, cardX + 36, legY, 26, 26, 7);
  ctx.fillStyle = '#DCFCE7';
  ctx.fill();
  ctx.strokeStyle = '#86EFAC';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#166534';
  ctx.font = '700 21px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('Disponible', cardX + 74, legY + 21);

  drawRoundedRect(ctx, cardX + 230, legY, 26, 26, 7);
  ctx.fillStyle = '#FEE2E2';
  ctx.fill();
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#991B1B';
  ctx.fillText('Reservado', cardX + 268, legY + 21);

  // Grilla 2x2 de los 4 meses de temporada
  const gridTop = cardY + 170;
  const colGap = 36;
  const rowGap = 36;
  const monthW = (cardW - 72 - colGap) / 2;
  const monthH = 490;
  const weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  SEASON_MONTHS.forEach(({ y, m }, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mx = cardX + 36 + col * (monthW + colGap);
    const my = gridTop + row * (monthH + rowGap);

    // Nombre del mes
    ctx.fillStyle = '#1E4D3F';
    ctx.font = '800 26px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${MONTH_NAMES[m]} ${y}`, mx, my + 28);

    const cellGap = 8;
    const cellSize = (monthW - cellGap * 6) / 7;

    // Días de la semana
    ctx.fillStyle = '#8C8477';
    ctx.font = '600 18px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    weekDays.forEach((wd, i) => {
      ctx.fillText(wd, mx + i * (cellSize + cellGap) + cellSize / 2, my + 64);
    });

    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();

    for (let d = 1; d <= days; d++) {
      const slot = offset + (d - 1);
      const c = slot % 7;
      const r = Math.floor(slot / 7);
      const cx = mx + c * (cellSize + cellGap);
      const cy = my + 80 + r * (cellSize + cellGap);

      const k = isoDate(y, m, d);
      const isBooked = bookedSet.has(k);

      drawRoundedRect(ctx, cx, cy, cellSize, cellSize, 12);
      ctx.fillStyle = isBooked ? '#FEE2E2' : '#DCFCE7';
      ctx.fill();
      ctx.strokeStyle = isBooked ? '#FCA5A5' : '#86EFAC';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = isBooked ? '#991B1B' : '#166534';
      ctx.font = '700 21px Inter, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const centerX = cx + cellSize / 2;
      const centerY = cy + cellSize / 2 + 1;
      ctx.fillText(String(d), centerX, centerY);

      // Tachado en días reservados
      if (isBooked) {
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(centerX - 13, centerY);
        ctx.lineTo(centerX + 13, centerY);
        ctx.stroke();
      }
    }
    ctx.textBaseline = 'alphabetic';
  });

  // Pie de imagen
  ctx.fillStyle = '#7A7265';
  ctx.font = '600 20px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'ARQETERRA · Bienes Raíces · Consultá tus fechas por WhatsApp',
    width / 2,
    height - 24
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('No se pudo generar la imagen del almanaque'));
      },
      'image/png',
      0.95
    );
  });
}

export async function downloadCalendarImage(property: Property): Promise<void> {
  const blob = await renderCalendarPng(property);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `almanaque-${property.slug || property.id}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function shareCalendarImage(
  property: Property
): Promise<'shared' | 'downloaded'> {
  const blob = await renderCalendarPng(property);
  const fileName = `almanaque-${property.slug || property.id}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
    try {
      await nav.share({
        title: `Disponibilidad · ${property.name}`,
        text: `Almanaque de disponibilidad — ${property.name} (Arqeterra Bienes Raíces)`,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      // Si el usuario canceló el diálogo nativo, no descargamos de más
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  // Fallback en PC o navegadores sin share de archivos: descarga el PNG listo para adjuntar
  await downloadCalendarImage(property);
  return 'downloaded';
}
