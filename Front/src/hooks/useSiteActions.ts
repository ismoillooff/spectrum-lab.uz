import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../routes/paths';
import { useCart } from '../store/cart';
import { useCatalog } from '../store/catalog';
import { useT, useUi } from '../store/ui';
import type { CtaAction } from '../types';
import { localize } from '../utils/localize';

/** Shared behaviour for CTAs across pages and admin-configured hero buttons. */
export function useSiteActions() {
  const t = useT();
  const navigate = useNavigate();

  const addToCart = useCallback(
    (productId: string, opts: { silent?: boolean } = {}) => {
      const { products } = useCatalog.getState();
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      useCart.getState().add(productId);
      if (opts.silent) return;
      const { lang, toast } = useUi.getState();
      toast({
        title: localize(product.name, lang),
        description: t.cart.added,
        tone: 'success',
        action: { label: t.cart.view, onClick: () => useCart.getState().open() },
      });
    },
    [t],
  );

  /** Opens the catalog page pre-filtered by category ("all" = no filter). */
  const showCategory = useCallback(
    (categoryId: string) => {
      useUi.getState().setCatalogCategory(categoryId);
      navigate(ROUTES.analyses);
    },
    [navigate],
  );

  const run = useCallback(
    (action: CtaAction) => {
      switch (action) {
        case 'catalog':
          return showCategory('all');
        case 'checkup':
          return navigate(ROUTES.checkup);
        case 'contact':
        case 'consult':
          return navigate(ROUTES.contacts);
        case 'sng':
          return navigate(ROUTES.sng);
        case 'homeVisit':
          return navigate(ROUTES.homeVisit);
        case 'cart':
          return useCart.getState().open();
      }
    },
    [navigate, showCategory],
  );

  return { run, addToCart, showCategory, navigate };
}
