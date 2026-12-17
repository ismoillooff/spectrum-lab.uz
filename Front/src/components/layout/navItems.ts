import { Building2, FlaskConical, Handshake, HeartPulse, House, type LucideIcon } from 'lucide-react';
import { ROUTES } from '../../routes/paths';
import { useT } from '../../store/ui';

export interface NavItem {
  key: string;
  to: string;
  label: string;
  /** Exact match only (needed for "/"). */
  end?: boolean;
}

export interface NavChild {
  key: string;
  to: string;
  title: string;
  text: string;
  Icon: LucideIcon;
}

export interface NavGroup {
  key: string;
  label: string;
  /** Plain link when set; dropdown when `children` is set. */
  to?: string;
  end?: boolean;
  children?: NavChild[];
}

/** Flat list of every page (footer). */
export function useNavItems(): NavItem[] {
  const t = useT();
  return [
    { key: 'home', to: ROUTES.home, label: t.nav.home, end: true },
    { key: 'about', to: ROUTES.about, label: t.nav.about },
    { key: 'analyses', to: ROUTES.analyses, label: t.nav.catalog },
    { key: 'services', to: ROUTES.services, label: t.nav.services },
    { key: 'checkup', to: ROUTES.checkup, label: t.nav.checkup },
    { key: 'sng', to: ROUTES.sng, label: t.nav.sng },
    { key: 'contacts', to: ROUTES.contacts, label: t.nav.contact },
    { key: 'admin', to: ROUTES.admin, label: t.nav.admin },
  ];
}

/** Grouped main navigation (navbar + mobile menu): 5 top-level entries, 2 with dropdowns. */
export function useNavTree(): NavGroup[] {
  const t = useT();
  const m = t.nav.menu;
  return [
    { key: 'home', label: t.nav.home, to: ROUTES.home, end: true },
    {
      key: 'analyses',
      label: t.nav.catalog,
      children: [
        { key: 'analyses', to: ROUTES.analyses, title: m.analyses.title, text: m.analyses.text, Icon: FlaskConical },
        { key: 'checkup', to: ROUTES.checkup, title: m.checkup.title, text: m.checkup.text, Icon: HeartPulse },
        { key: 'homeVisit', to: ROUTES.homeVisit, title: m.homeVisit.title, text: m.homeVisit.text, Icon: House },
      ],
    },
    { key: 'services', label: t.nav.services, to: ROUTES.services },
    {
      key: 'about',
      label: t.nav.about,
      children: [
        { key: 'about', to: ROUTES.about, title: m.about.title, text: m.about.text, Icon: Building2 },
        { key: 'sng', to: ROUTES.sng, title: m.sng.title, text: m.sng.text, Icon: Handshake },
      ],
    },
    { key: 'contacts', label: t.nav.contact, to: ROUTES.contacts },
  ];
}

/** A group is "active" when the current path is one of its pages. */
export const isGroupActive = (group: NavGroup, pathname: string) =>
  group.children ? group.children.some((c) => c.to === pathname) : group.end ? pathname === group.to : pathname.startsWith(group.to ?? '\u0000');
