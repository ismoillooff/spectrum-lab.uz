import { memo } from 'react';
import { IMAGE_LIBRARY, imageSources, isImageKey } from '../../data/images';
import { cn } from '../../utils/cn';

interface Props {
  /** IMAGE_LIBRARY key or any URL. */
  src: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

/** Responsive <picture>: WebP srcset with JPG fallback, lazy by default, eager + high priority for LCP images. */
export const SmartImage = memo(function SmartImage({ src, alt, sizes = '100vw', priority = false, className, imgClassName }: Props) {
  const loading = priority ? 'eager' : 'lazy';
  const fetchPriority = priority ? 'high' : 'auto';

  if (!isImageKey(src)) {
    return (
      <img src={src} alt={alt ?? ''} loading={loading} decoding="async" fetchPriority={fetchPriority} className={cn(className, imgClassName)} />
    );
  }

  const { srcSet, fallback } = imageSources(src);
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={srcSet} sizes={sizes} />
      <img
        src={fallback}
        alt={alt ?? IMAGE_LIBRARY[src].alt}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </picture>
  );
});
