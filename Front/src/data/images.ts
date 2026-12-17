/**
 * Site imagery. Originals live in /assets/images (repo root); `npm run images`
 * builds responsive variants into public/assets/images as <key>-<640|1024|1600>.webp + <key>-1600.jpg.
 */
export const IMAGE_LIBRARY = {
  'hero-lab-reception': { alt: 'Spectrum-lab qabulxonasi: shifokor bemor bilan suhbatlashmoqda', ratio: 1672 / 941 },
  'hero-home-visit': { alt: 'Hamshira uyda tahlil olishga tayyorlanmoqda', ratio: 1672 / 941 },
  'hero-checkup-family': { alt: 'Oila check-up dasturi bo‘yicha shifokor bilan', ratio: 1672 / 941 },
  'service-lab-tests': { alt: 'Laboratoriyada qon namunalarini tahlil qilish', ratio: 1448 / 1086 },
  'service-home-sampling': { alt: 'Uyda namuna olish xizmati', ratio: 1448 / 1086 },
  'service-pcr-diagnostics': { alt: 'PCR diagnostika laboratoriyasi', ratio: 1448 / 1086 },
  'service-ultrasound': { alt: 'Ultratovush tekshiruvi (UZD)', ratio: 1448 / 1086 },
  'ad-sng-medical-campaign': { alt: 'SNG bo‘yicha laboratoriya hamkorligi', ratio: 1672 / 941 },
  'admin-dashboard-preview': { alt: 'Spectrum-lab admin paneli ko‘rinishi', ratio: 1585 / 992 },
  'contact-location-lab': { alt: 'Spectrum-lab laboratoriya binosi', ratio: 1448 / 1086 },
} as const;

export type ImageKey = keyof typeof IMAGE_LIBRARY;

export function isImageKey(value: string): value is ImageKey {
  return value in IMAGE_LIBRARY;
}

const BASE = '/assets/images';

export function imageSources(key: ImageKey) {
  return {
    srcSet: [640, 1024, 1600].map((w) => `${BASE}/${key}-${w}.webp ${w}w`).join(', '),
    fallback: `${BASE}/${key}-1600.jpg`,
    thumb: `${BASE}/${key}-640.webp`,
  };
}
