import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../utils/cn';
import { safeEmbed } from '../../utils/links';

interface Props {
  /** Embed src (validated again here — only allow-listed map providers are framed). */
  src?: string;
  title: string;
  loadingLabel: string;
  className?: string;
}

/**
 * Responsive map iframe: fills its (positioned, sized) parent whatever width/height the
 * pasted embed code had. Lazy-loaded, sandboxed, with a skeleton until the map paints.
 */
export function MapFrame({ src, title, loadingLabel, className }: Props) {
  const safe = safeEmbed(src);
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const loaded = !!safe && loadedSrc === safe;
  if (!safe) return null;

  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-ink-900', className)}>
      <div
        aria-hidden={loaded}
        className={cn('absolute inset-0 grid place-items-center transition-opacity duration-500', loaded ? 'opacity-0' : 'opacity-100')}
      >
        <div aria-hidden="true" className="map-grid absolute inset-0 opacity-60" />
        <span className="relative flex flex-col items-center gap-2 text-xs font-medium text-white/60" role="status">
          <MapPin className="h-6 w-6 animate-bounce text-brand-500" aria-hidden="true" />
          {loadingLabel}
        </span>
      </div>
      <iframe
        key={safe}
        src={safe}
        title={title}
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        onLoad={() => setLoadedSrc(safe)}
        className={cn('absolute inset-0 h-full w-full border-0 transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0')}
      />
    </div>
  );
}
