export const LANGS = ['uz', 'ru', 'kz', 'kg', 'tj'] as const;
export type Lang = (typeof LANGS)[number];

/** Text stored per language. `uz` is always required; missing languages fall back (see utils/localize). */
export type LocalizedText = { uz: string } & Partial<Record<Exclude<Lang, 'uz'>, string>>;

export type CategoryIcon =
  | 'droplet'
  | 'flask'
  | 'activity'
  | 'dna'
  | 'flower'
  | 'scan'
  | 'heart'
  | 'home'
  | 'microscope'
  | 'syringe';

export interface Category {
  id: string;
  name: LocalizedText;
  icon: CategoryIcon;
}

export interface Product {
  id: string;
  categoryId: string;
  name: LocalizedText;
  description: LocalizedText;
  /** Result turnaround in hours (0.5 = 30 min). */
  turnaroundHours: number;
  /** Price in UZS. */
  price: number;
  popular?: boolean;
  /** For packages: ids of included tests. */
  includes?: string[];
  /** For packages covering several people (family check-up): savings use includes × persons. */
  persons?: number;
}

export type CtaAction = 'catalog' | 'contact' | 'homeVisit' | 'cart' | 'checkup' | 'consult' | 'sng';

export interface HeroCta {
  label: LocalizedText;
  action: CtaAction;
}

export interface HeroSlide {
  id: string;
  /** Either a key from IMAGE_LIBRARY or an absolute/relative URL. */
  image: string;
  eyebrow: LocalizedText;
  /** Wrap words in *asterisks* to get the yellow highlight. */
  title: LocalizedText;
  subtitle: LocalizedText;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  active: boolean;
}

export interface CartLine {
  productId: string;
  qty: number;
}

export type OrderStatus = 'sent' | 'demo' | 'offline';

export interface OrderItemSnapshot {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface StoredRequest {
  id: string;
  kind: 'order' | 'contact';
  createdAt: string;
  customerName: string;
  phone: string;
  address?: string;
  comment?: string;
  language: Lang;
  items: OrderItemSnapshot[];
  total: number;
  status: OrderStatus;
}
