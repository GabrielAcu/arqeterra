'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';

export function parseVideoUrl(raw: string): {
  kind: 'youtube' | 'youtube-short' | 'direct' | 'link';
  id?: string;
  url: string;
} {
  const url = raw.trim();
  const shortMatch = url.match(/youtube\.com\/shorts\/([\w-]{11})/);
  if (shortMatch) {
    return { kind: 'youtube-short', id: shortMatch[1], url };
  }
  const ytMatch = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  if (ytMatch) {
    return { kind: 'youtube', id: ytMatch[1], url };
  }
  if (
    url.includes('res.cloudinary.com') ||
    /\.(mp4|webm|mov)(\?|$)/i.test(url)
  ) {
    return { kind: 'direct', url };
  }
  return { kind: 'link', url };
}

function getCloudinaryPoster(url: string): string | undefined {
  if (!url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) {
    return undefined;
  }
  return url
    .replace('/video/upload/', '/video/upload/so_1,f_jpg,q_auto/')
    .replace(/\.(mp4|webm|mov)(\?.*)?$/i, '.jpg');
}

function LazyYouTube({
  id,
  isShort,
  title,
}: {
  id: string;
  isShort: boolean;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);

  const containerCls = isShort
    ? 'relative w-full max-w-[300px] mx-auto aspect-[9/16] rounded-xl overflow-hidden bg-black'
    : 'relative w-full aspect-video rounded-xl overflow-hidden bg-black';

  if (playing) {
    return (
      <div className={containerCls}>
        <iframe
          className="w-full h-full border-0"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={title}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className={`${containerCls} group cursor-pointer block`}
      aria-label={`Reproducir ${title}`}
    >
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt={title}
        loading="lazy"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
      />
      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex flex-col items-center justify-center gap-2">
        <span className="w-16 h-16 rounded-full bg-cobre text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Play className="w-7 h-7 fill-current ml-1" />
        </span>
        <span className="text-xs font-semibold text-white bg-black/60 px-3 py-1 rounded-full">
          {isShort ? 'Ver recorrido (Short)' : 'Reproducir video'}
        </span>
      </div>
    </button>
  );
}

export default function PropertyVideos({
  videos,
  name,
}: {
  videos: string[];
  name: string;
}) {
  if (!videos || videos.length === 0) return null;

  return (
    <div className="bg-blanco rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-verde">Videos del inmueble</h2>
      {videos.map((v, idx) => {
        const parsed = parseVideoUrl(v);
        if (parsed.kind === 'youtube' || parsed.kind === 'youtube-short') {
          return (
            <LazyYouTube
              key={`${v}-${idx}`}
              id={parsed.id!}
              isShort={parsed.kind === 'youtube-short'}
              title={`Video ${idx + 1} de ${name}`}
            />
          );
        }
        if (parsed.kind === 'direct') {
          return (
            <video
              key={`${v}-${idx}`}
              className="w-full aspect-video rounded-xl bg-black"
              controls
              playsInline
              preload="metadata"
              poster={getCloudinaryPoster(parsed.url)}
              src={parsed.url}
            />
          );
        }
        return (
          <a
            key={`${v}-${idx}`}
            href={parsed.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-sm font-semibold text-verde border border-verde rounded-xl px-4 py-2 hover:bg-verde hover:text-blanco transition-colors"
          >
            Ver video externo
          </a>
        );
      })}
    </div>
  );
}
