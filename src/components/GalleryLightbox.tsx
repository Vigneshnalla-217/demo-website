import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { IMAGE_ASSETS } from '../assets/imageManifest';
import { GalleryItem } from '../types/restaurant';
import { EditorialImage } from './EditorialImage';

interface GalleryLightboxProps {
  items: GalleryItem[];
  selectedIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function GalleryLightbox({
  items,
  selectedIndex,
  onClose,
  onPrev,
  onNext,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);

  const activeItem = items[selectedIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    }

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        onClose();
      }
    };
    dialog.addEventListener('click', handleBackdropClick);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.removeEventListener('click', handleBackdropClick);
      document.body.style.overflow = previousOverflow;
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrev, onNext]);

  // Preload neighboring gallery frames for instant switching
  useEffect(() => {
    if (items.length < 2) return;
    const prevIdx = (selectedIndex - 1 + items.length) % items.length;
    const nextIdx = (selectedIndex + 1) % items.length;
    [items[prevIdx], items[nextIdx]].forEach((neighbor) => {
      const asset = IMAGE_ASSETS[neighbor.imageKey];
      if (asset) {
        const img = new window.Image();
        img.src = asset.fallbackSrc;
      }
    });
  }, [items, selectedIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    if (delta > 45) {
      onPrev();
    } else if (delta < -45) {
      onNext();
    }
    touchStartX.current = null;
  };

  if (!activeItem) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="gallery-lightbox-title"
      onClose={onClose}
      className="fixed inset-0 m-0 w-screen h-screen max-w-none max-h-none bg-brand-charcoal/96 text-brand-ivory p-0 border-0 backdrop:bg-brand-charcoal/90"
    >
      <div className="w-full h-full flex flex-col justify-between p-4 sm:p-8">
        {/* Top Bar */}
        <div className="flex items-center justify-between text-brand-ivory">
          <div className="flex items-center gap-3 text-xs tracking-wider uppercase">
            <span className="text-brand-gold font-semibold">{activeItem.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-brand-beige/85">
              {String(selectedIndex + 1).padStart(2, '0')} /{' '}
              {String(items.length).padStart(2, '0')}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="w-11 h-11 inline-flex items-center justify-center border border-brand-white/25 text-brand-white hover:bg-brand-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Image & Navigation */}
        <div
          className="relative flex-1 flex items-center justify-center my-4 min-h-0"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous gallery image"
            className="hidden sm:inline-flex w-11 h-11 items-center justify-center border border-brand-white/25 bg-brand-charcoal/70 text-brand-white hover:bg-brand-gold hover:text-brand-charcoal transition-colors mr-4 shrink-0 focus-visible:outline-2 focus-visible:outline-brand-gold"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-h-[70vh] max-w-5xl w-full h-full flex items-center justify-center overflow-hidden">
            <EditorialImage
              imageKey={activeItem.imageKey}
              alt={activeItem.imageAlt}
              sizes="(min-width: 1024px) 1024px, 95vw"
              fallbackTitle={activeItem.title}
              className="max-h-[70vh] w-auto max-w-full object-contain"
              loading="eager"
            />
          </div>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next gallery image"
            className="hidden sm:inline-flex w-11 h-11 items-center justify-center border border-brand-white/25 bg-brand-charcoal/70 text-brand-white hover:bg-brand-gold hover:text-brand-charcoal transition-colors ml-4 shrink-0 focus-visible:outline-2 focus-visible:outline-brand-gold"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Caption & Mobile Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-brand-ivory max-w-5xl mx-auto w-full">
          <div>
            <h3
              id="gallery-lightbox-title"
              className="font-editorial text-2xl sm:text-3xl font-medium text-brand-white"
            >
              {activeItem.title}
            </h3>
            <p className="text-sm text-brand-beige/85 mt-1">{activeItem.caption}</p>
          </div>

          <div className="flex sm:hidden items-center gap-3">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous image"
              className="min-h-11 flex-1 inline-flex items-center justify-center gap-1 border border-brand-white/25 px-4 text-xs uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-brand-gold"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next image"
              className="min-h-11 flex-1 inline-flex items-center justify-center gap-1 border border-brand-white/25 px-4 text-xs uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-brand-gold"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
