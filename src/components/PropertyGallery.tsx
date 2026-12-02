'use client';

import { useState } from 'react';

const PLACEHOLDER_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#A59C8E"/><text x="50%" y="50%" fill="#FFFCF6" font-family="sans-serif" font-size="32" text-anchor="middle">Fotos próximamente</text></svg>'
  );

export default function PropertyGallery({
  photos,
  name,
}: {
  photos: string[];
  name: string;
}) {
  const list = photos.length > 0 ? photos : [PLACEHOLDER_SVG];
  const [active, setActive] = useState(0);

  return (
    <div className="bg-blanco rounded-2xl p-3 sm:p-4 shadow-sm min-w-0">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-piedra">
        <img
          src={list[active]}
          alt={`${name} — Foto ${active + 1}`}
          className="w-full h-full object-cover"
        />
        {list.length > 1 && (
          <span className="absolute bottom-2 right-2 bg-black/65 text-white text-xs px-2.5 py-1 rounded-full">
            {active + 1} / {list.length}
          </span>
        )}
      </div>

      {list.length > 1 && (
        <div className="flex gap-2 mt-2.5 overflow-x-auto pb-1">
          {list.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActive(idx)}
              className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                idx === active
                  ? 'border-cobre opacity-100'
                  : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={src}
                alt={`Miniatura ${idx + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
