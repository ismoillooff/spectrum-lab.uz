import { beforeEach, describe, expect, it, vi } from 'vitest';

// Minimal localStorage for the zustand persist middleware (vitest runs in node).
const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
});

describe('catalog store migration v1 → v2', () => {
  beforeEach(() => {
    mem.clear();
    vi.resetModules();
  });

  it('appends the new packages to a v1 catalog without losing admin edits', async () => {
    const { initialProducts, initialCategories, initialSlides } = await import('../data/initialData');
    const v1Products = initialProducts
      .filter((p) => !['hba1c', 'checkup-liver', 'checkup-diabetes', 'checkup-family'].includes(p.id))
      .map((p) => (p.id === 'cbc' ? { ...p, price: 77000 } : p)); // an admin price edit
    mem.set('spectrum:catalog', JSON.stringify({ state: { categories: initialCategories, products: v1Products, slides: initialSlides }, version: 1 }));

    const { useCatalog } = await import('./catalog');
    await useCatalog.persist.rehydrate();
    const products = useCatalog.getState().products;

    expect(products.find((p) => p.id === 'cbc')?.price).toBe(77000);
    for (const id of ['hba1c', 'checkup-liver', 'checkup-diabetes', 'checkup-family']) expect(products.some((p) => p.id === id)).toBe(true);
    expect(products.length).toBe(initialProducts.length);
  });
});
