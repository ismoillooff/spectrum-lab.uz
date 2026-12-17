import { createJSONStorage } from 'zustand/middleware';

/**
 * Persistence layer for every Zustand store (catalog, cart, orders, language, admin session).
 *
 * Today everything lives in the browser's localStorage. When a backend database is added,
 * swap stores one by one: e.g. load the catalog with `fetch('/api/catalog')` on startup and
 * send admin edits to `/api/admin/*` inside the store actions — components don't change,
 * because they only talk to the stores.
 */
export const persistStorage = <S>() => createJSONStorage<S>(() => localStorage);
