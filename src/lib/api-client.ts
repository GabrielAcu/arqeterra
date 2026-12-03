import type { Property, SiteSettings } from '@/types/property';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Error de red' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getProperties: (includeAll = false) =>
    request<Property[]>(`/api/properties${includeAll ? '?all=1' : ''}`),

  getProperty: (id: string) => request<Property>(`/api/properties/${id}`),

  createProperty: (data: Partial<Property>) =>
    request<Property>('/api/properties', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProperty: (id: string, data: Partial<Property>) =>
    request<Property>(`/api/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteProperty: (id: string) =>
    request<{ ok: boolean }>(`/api/properties/${id}`, {
      method: 'DELETE',
    }),

  removeDemoProperties: () =>
    request<{ ok: boolean; removed: number }>('/api/properties/demo', {
      method: 'DELETE',
    }),

  toggleBookedDate: (id: string, date: string) =>
    request<{ booked: string[] }>(`/api/properties/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ date }),
    }),

  uploadPhoto: async (file: File): Promise<{ url: string }> => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: form });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al subir foto' }));
      throw new Error(err.error || 'Error al subir foto');
    }
    return res.json();
  },

  uploadVideoDirect: async (
    file: File,
    onProgress?: (pct: number) => void
  ): Promise<{ url: string }> => {
    const signRes = await fetch('/api/cloudinary/sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resourceType: 'video' }),
    });
    const sign = (await signRes.json()) as {
      configured: boolean;
      error?: string;
      cloudName?: string;
      apiKey?: string;
      timestamp?: number;
      folder?: string;
      signature?: string;
    };

    if (!sign.configured || !sign.cloudName || !sign.apiKey || !sign.signature) {
      throw new Error(
        sign.error ||
          'Falta configurar Cloudinary en las variables de entorno.'
      );
    }

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', sign.apiKey);
    form.append('timestamp', String(sign.timestamp));
    form.append('folder', sign.folder || 'arqueterra/videos');
    form.append('signature', sign.signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${sign.cloudName}/video/upload`;

    return new Promise<{ url: string }>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', endpoint);
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && onProgress) {
          onProgress(Math.round((ev.loaded / ev.total) * 100));
        }
      };
      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
            // Inyectamos f_auto,q_auto para compresión óptima en celulares
            const optimized = String(data.secure_url).replace(
              '/video/upload/',
              '/video/upload/f_auto,q_auto/'
            );
            resolve({ url: optimized });
          } else {
            reject(
              new Error(data?.error?.message || 'Error al subir el video')
            );
          }
        } catch {
          reject(new Error('Respuesta inválida de Cloudinary'));
        }
      };
      xhr.onerror = () => reject(new Error('Error de red al subir el video'));
      xhr.send(form);
    });
  },

  login: (pin: string) =>
    request<{ ok: boolean }>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    }),

  getSettings: () => request<SiteSettings>('/api/settings'),

  updateSettings: (data: Partial<SiteSettings>) =>
    request<SiteSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
