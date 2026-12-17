import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '../services/storage';
import type { CartLine, Product } from '../types';

const MAX_QTY = 20;

export type CartView = 'cart' | 'checkout' | 'success';

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  view: CartView;
  setView: (view: CartView) => void;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  open: (view?: CartView) => void;
  close: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      view: 'cart',
      setView: (view) => set({ view }),
      add: (productId, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.productId === productId);
          if (existing) {
            return { lines: s.lines.map((l) => (l.productId === productId ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l)) };
          }
          return { lines: [...s.lines, { productId, qty: Math.min(MAX_QTY, qty) }] };
        }),
      setQty: (productId, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.productId !== productId) : s.lines.map((l) => (l.productId === productId ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
      open: (view = 'cart') => set({ isOpen: true, view }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: 'spectrum:cart',
      version: 1,
      storage: persistStorage(),
      partialize: ({ lines }) => ({ lines }),
    },
  ),
);

export interface ResolvedLine {
  product: Product;
  qty: number;
  lineTotal: number;
}

/** Joins cart lines with the live catalog (admin price edits apply immediately; deleted products drop out). */
export function resolveCart(lines: CartLine[], products: Product[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const resolved: ResolvedLine[] = [];
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product || line.qty <= 0) continue;
    resolved.push({ product, qty: line.qty, lineTotal: product.price * line.qty });
  }
  const total = resolved.reduce((sum, l) => sum + l.lineTotal, 0);
  const count = resolved.reduce((sum, l) => sum + l.qty, 0);
  return { lines: resolved, total, count };
}
