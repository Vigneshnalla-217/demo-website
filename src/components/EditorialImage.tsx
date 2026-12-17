import { useState } from 'react';
import { Utensils } from 'lucide-react';
import { IMAGE_ASSETS, ImageAssetKey } from '../assets/imageManifest';

interface EditorialImageProps {
  imageKey: ImageAssetKey;
  alt: string;
  sizes: string;
  fallbackTitle?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  priority?: boolean;
}

export function EditorialImage({
  imageKey,
  alt,
  sizes,
  fallbackTitle,
  className = '',
  loading = 'lazy',
  priority = false,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const asset = IMAGE_ASSETS[imageKey];

  if (hasError || !asset) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-beige via-brand-ivory to-brand-beige text-brand-charcoal p-6 text-center ${className}`}
      >
        <Utensils className="w-6 h-6 text-brand-gold-deep mb-2" aria-hidden="true" />
        <span className="font-editorial text-lg font-medium tracking-tight">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <picture className="block w-full h-full relative bg-brand-beige/60 overflow-hidden">
      {!isLoaded && !priority && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-brand-beige/80 animate-pulse pointer-events-none"
        />
      )}
      <source type="image/avif" srcSet={asset.avifSrcSet} sizes={sizes} />
      <source type="image/webp" srcSet={asset.webpSrcSet} sizes={sizes} />
      <img
        src={asset.fallbackSrc}
        alt={alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : loading}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`transition-opacity duration-300 ${
          isLoaded || priority ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </picture>
  );
}
