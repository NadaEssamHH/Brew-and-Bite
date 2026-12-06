import { CatalogStats, MenuItem } from '../types/menu';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export interface MenuResponse {
  items: MenuItem[];
  stats: CatalogStats;
}

export interface MutationResponse {
  item: MenuItem;
  stats: CatalogStats;
}

export interface DeleteResponse {
  deletedId: string;
  stats: CatalogStats;
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const getEffectivePrice = (item: MenuItem): number => {
  if (
    item.isDailySpecial &&
    typeof item.specialPrice === 'number' &&
    Number.isFinite(item.specialPrice)
  ) {
    return item.specialPrice;
  }
  return item.price;
};

export const computeLocalStats = (items: MenuItem[]): CatalogStats => ({
  total: items.length,
  inStock: items.filter((item) => item.available !== false).length,
  soldOut: items.filter((item) => item.available === false).length,
  activeSpecials: items.filter((item) => Boolean(item.isDailySpecial)).length,
});

export async function fetchMenuFromApi(): Promise<MenuResponse> {
  const response = await fetch(`${API_BASE}/api/menu`);
  return handleApiResponse<MenuResponse>(response);
}

export async function createMenuItemApi(
  item: Omit<MenuItem, 'id'>
): Promise<MutationResponse> {
  const response = await fetch(`${API_BASE}/api/menu`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  return handleApiResponse<MutationResponse>(response);
}

export async function updateMenuItemApi(item: MenuItem): Promise<MutationResponse> {
  const response = await fetch(`${API_BASE}/api/menu/${encodeURIComponent(item.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  return handleApiResponse<MutationResponse>(response);
}

export async function toggleAvailabilityApi(
  id: string,
  available?: boolean
): Promise<MutationResponse> {
  const response = await fetch(
    `${API_BASE}/api/menu/${encodeURIComponent(id)}/availability`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(available === undefined ? {} : { available }),
    }
  );
  return handleApiResponse<MutationResponse>(response);
}

export async function deleteMenuItemApi(id: string): Promise<DeleteResponse> {
  const response = await fetch(`${API_BASE}/api/menu/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return handleApiResponse<DeleteResponse>(response);
}
