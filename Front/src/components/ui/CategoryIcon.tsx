import { Activity, Dna, Droplet, FlaskConical, Flower2, HeartPulse, House, Microscope, ScanLine, Syringe, type LucideProps } from 'lucide-react';
import type { CategoryIcon as IconKey } from '../../types';

export const CATEGORY_ICONS: Record<IconKey, (p: LucideProps) => React.ReactNode> = {
  droplet: Droplet,
  flask: FlaskConical,
  activity: Activity,
  dna: Dna,
  flower: Flower2,
  scan: ScanLine,
  heart: HeartPulse,
  home: House,
  microscope: Microscope,
  syringe: Syringe,
};

export function CategoryIcon({ icon, ...props }: { icon: IconKey } & LucideProps) {
  const Icon = CATEGORY_ICONS[icon] ?? FlaskConical;
  return <Icon aria-hidden="true" {...props} />;
}
