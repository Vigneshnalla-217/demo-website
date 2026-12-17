import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { EditorialImage } from './EditorialImage';

const GalleryLightbox = lazy(() => import('./GalleryLightbox'));

export function Gallery() {
  const { config } = useRestaurant();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastTriggerIdx = useRef<number | null>(null);

  const items = config.gallery.items;

  const openLightbox = useCallback((idx: number) => {
    lastTriggerIdx.current = idx;
    setSelectedIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
    const idx = lastTriggerIdx.current;
    if (idx !== null) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[idx]?.focus();
      });
    }
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + items.length) % items.length
    );
  }, [items.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
  }, [items.length]);

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-brand-white text-brand-charcoal py-20 md:py-28 border-b border-brand-beige"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep mb-3">
            {config.gallery.eyebrow}
          </p>
          <h2
            id="gallery-heading"
            className="font-editorial text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-tight text-brand-charcoal mb-3"
            style={{ textWrap: 'balance' }}
          >
            {config.gallery.heading}
          </h2>
          <p className="text-sm sm:text-base text-brand-charcoal/72 leading-relaxed">
            {config.gallery.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 auto-rows-[240px] md:auto-rows-[260px] gap-4 sm:gap-5">
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => openLightbox(idx)}
              aria-label={`View larger image: ${item.title}`}
              className={`group relative overflow-hidden bg-brand-beige text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-charcoal ${item.spanClass}`}
            >
              <EditorialImage
                imageKey={item.imageKey}
                alt={item.imageAlt}
                sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                fallbackTitle={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/85 via-brand-charcoal/15 to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-200"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4 text-brand-white sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-visible:opacity-100 sm:group-focus-visible:translate-y-0 transition-all duration-200">
                <div>
                  <span className="block text-[11px] font-semibold tracking-wider uppercase text-brand-gold">
                    {item.category}
                  </span>
                  <span className="font-editorial text-xl font-medium leading-tight">
                    {item.title}
                  </span>
                </div>
                <span className="w-11 h-11 inline-flex items-center justify-center border border-brand-white/40 bg-brand-charcoal/50 shrink-0">
                  <Expand className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedIndex !== null && (
        <Suspense fallback={null}>
          <GalleryLightbox
            items={items}
            selectedIndex={selectedIndex}
            onClose={closeLightbox}
            onPrev={showPrev}
            onNext={showNext}
          />
        </Suspense>
      )}
    </section>
  );
}
