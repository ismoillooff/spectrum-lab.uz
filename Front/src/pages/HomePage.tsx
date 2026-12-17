import { CheckupPackages } from '../components/sections/CheckupPackages';
import { ContactCta } from '../components/sections/ContactCta';
import { HeroSlider } from '../components/sections/HeroSlider';
import { PopularAnalyses } from '../components/sections/PopularAnalyses';
import { Services } from '../components/sections/Services';
import { SngBanner } from '../components/sections/SngBanner';
import { TrustStrip } from '../components/sections/TrustStrip';
import { usePageMeta } from '../hooks/usePageMeta';

/** `/` — entry page: hero + previews that link to each full page. */
export function HomePage() {
  usePageMeta('home');
  return (
    <>
      <HeroSlider />
      <TrustStrip />
      <Services />
      <PopularAnalyses />
      <CheckupPackages limit={4} showConsult={false} />
      <SngBanner />
      <ContactCta />
    </>
  );
}
