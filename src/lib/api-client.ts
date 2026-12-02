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
