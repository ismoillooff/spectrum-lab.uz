import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '../services/storage';
import { pages } from '../data/pages';
import { translations } from '../data/translations';
import { LANGS, type Lang } from '../types';

export interface Toast {
  id: number;
  title: string;
  description?: string;
  tone?: 'success' | 'info' | 'error';
  action?: { label: string; onClick: () => void };
}

interface UiState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Catalog filter lives here so services / hero CTAs can pre-select a category. */
  catalogCategory: string;
  setCatalogCategory: (id: string) => void;
  toasts: Toast[];
  toast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
}

let toastSeq = 0;

export const useUi = create<UiState>()(
  persist(
    (set, get) => ({
      lang: 'uz',
      setLang: (lang) => set({ lang: LANGS.includes(lang) ? lang : 'uz' }),
      catalogCategory: 'all',
      setCatalogCategory: (id) => set({ catalogCategory: id }),
      toasts: [],
      toast: (toast) => {
        const id = ++toastSeq;
        set({ toasts: [...get().toasts.slice(-2), { ...toast, id }] });
        window.setTimeout(() => get().dismissToast(id), 3800);
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: 'spectrum:lang',
      version: 1,
      storage: persistStorage(),
      partialize: ({ lang }) => ({ lang }),
    },
  ),
);

export const useLang = () => useUi((s) => s.lang);
export const useT = () => translations[useUi((s) => s.lang)];
/** Copy for routed pages (SEO, About, Services …) in the current language. */
export const usePages = () => pages[useUi((s) => s.lang)];
