import AdminRoute from '../components/admin/AdminRoute';
import { usePageMeta } from '../hooks/usePageMeta';

/** `/admin` — login gate + admin panel (own layout, lazy-loaded, noindex). */
export default function AdminPage() {
  usePageMeta('admin', { noindex: true });
  return <AdminRoute />;
}
