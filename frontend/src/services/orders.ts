import { OrderPayload, PageResponse, SterilizationOrder, SterilizationStatus } from '../types/order';

const API_URL = import.meta.env.VITE_API_URL ?? '/api';

interface SearchParams {
  term?: string;
  status?: SterilizationStatus | '';
  page?: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message ?? 'No se pudo completar la operacion');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function searchOrders(params: SearchParams): Promise<PageResponse<SterilizationOrder>> {
  const query = new URLSearchParams();
  if (params.term) query.set('term', params.term);
  if (params.status) query.set('status', params.status);
  query.set('page', String(params.page ?? 0));
  query.set('size', '8');
  return request<PageResponse<SterilizationOrder>>(`/orders?${query.toString()}`);
}

export function createOrder(payload: OrderPayload): Promise<SterilizationOrder> {
  return request<SterilizationOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateOrder(id: number, payload: OrderPayload): Promise<SterilizationOrder> {
  return request<SterilizationOrder>(`/orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteOrder(id: number): Promise<void> {
  return request<void>(`/orders/${id}`, { method: 'DELETE' });
}
