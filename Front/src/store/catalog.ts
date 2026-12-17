import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '../services/storage';
import { initialCategories, initialProducts, initialSlides } from '../data/initialData';
import type { Category, HeroSlide, Product } from '../types';

interface CatalogState {
  categories: Category[];
  products: Product[];
  slides: HeroSlide[];
  upsertCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  upsertProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  upsertSlide: (slide: HeroSlide) => void;
  deleteSlide: (id: string) => void;
  toggleSlide: (id: string) => void;
  moveSlide: (id: string, direction: -1 | 1) => void;
  resetDemo: () => void;
}

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const index = list.findIndex((x) => x.id === item.id);
  if (index === -1) return [...list, item];
  const next = list.slice();
  next[index] = item;
  return next;
}

const initial = () => ({
  categories: structuredClone(initialCategories),
  products: structuredClone(initialProducts),
  slides: structuredClone(initialSlides),
});

export const CATALOG_KEY = 'spectrum:catalog';
const V2_PRODUCT_IDS = ['hba1c', 'checkup-liver', 'checkup-diabetes', 'checkup-family'];

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      ...initial(),
      upsertCategory: (category) => set((s) => ({ categories: upsert(s.categories, category) })),
      deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
      upsertProduct: (product) => set((s) => ({ products: upsert(s.products, product) })),
      deleteProduct: (id) =>
        set((s) => ({
          products: s.products
            .filter((p) => p.id !== id)
            .map((p) => (p.includes?.includes(id) ? { ...p, includes: p.includes.filter((x) => x !== id) } : p)),
        })),
      upsertSlide: (slide) => set((s) => ({ slides: upsert(s.slides, slide) })),
      deleteSlide: (id) => set((s) => ({ slides: s.slides.filter((x) => x.id !== id) })),
      toggleSlide: (id) => set((s) => ({ slides: s.slides.map((x) => (x.id === id ? { ...x, active: !x.active } : x)) })),
      moveSlide: (id, direction) =>
        set((s) => {
          const i = s.slides.findIndex((x) => x.id === id);
          const j = i + direction;
          if (i < 0 || j < 0 || j >= s.slides.length) return s;
          const slides = s.slides.slice();
          [slides[i], slides[j]] = [slides[j], slides[i]];
          return { slides };
        }),
      resetDemo: () => set(initial()),
    }),
    {
      name: CATALOG_KEY,
      version: 2,
      storage: persistStorage(),
      partialize: ({ categories, products, slides }) => ({ categories, products, slides }),
      // v2 added HbA1c + three check-up packages: merge them into catalogs saved by v1
      // (keeps every admin edit; only appends products whose id is missing).
      migrate: (persisted, version) => {
        const state = persisted as Pick<CatalogState, 'categories' | 'products' | 'slides'>;
        if (version < 2 && state?.products) {
          const known = new Set(state.products.map((p) => p.id));
          const added = initialProducts.filter((p) => V2_PRODUCT_IDS.includes(p.id) && !known.has(p.id));
          state.products = [...state.products, ...structuredClone(added)];
        }
        return state as CatalogState;
      },
    },
  ),
);
