import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '../services/storage';
import type { StoredRequest } from '../types';

interface OrdersState {
  requests: StoredRequest[];
  add: (request: StoredRequest) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const ORDERS_KEY = 'spectrum:orders';

export const useOrders = create<OrdersState>()(
  persist(
    (set) => ({
      requests: [],
      add: (request) => set((s) => ({ requests: [request, ...s.requests].slice(0, 200) })),
      remove: (id) => set((s) => ({ requests: s.requests.filter((r) => r.id !== id) })),
      clear: () => set({ requests: [] }),
    }),
    { name: ORDERS_KEY, version: 1, storage: persistStorage() },
  ),
);
