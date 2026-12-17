import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export function LegalDialog() {
  const { config, activeLegalPage, closeLegalPage } = useRestaurant();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeLegalPage && !dialog.open) {
      dialog.showModal();
    } else if (!activeLegalPage && dialog.open) {
      dialog.close();
    }

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        closeLegalPage();
      }
    };
    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
  }, [activeLegalPage, closeLegalPage]);

  const content =
    activeLegalPage === 'privacy'
      ? config.legal.privacyPolicy
      : activeLegalPage === 'terms'
        ? config.legal.termsOfService
        : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="legal-dialog-title"
      onClose={closeLegalPage}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[85vh] bg-brand-ivory text-brand-charcoal border border-brand-beige p-0 overflow-hidden"
    >
      {content && (
        <div className="flex flex-col max-h-[85vh]">
          <div className="px-6 py-5 bg-brand-white border-b border-brand-beige flex items-center justify-between gap-4">
            <div>
              <h2
                id="legal-dialog-title"
                className="font-editorial text-2xl sm:text-3xl font-semibold text-brand-charcoal"
              >
                {content.title}
              </h2>
              <p className="text-xs text-brand-charcoal/70 mt-0.5">
                {config.legal.entityName} · Last updated: {content.lastUpdated}
              </p>
            </div>
            <button
              type="button"
              onClick={closeLegalPage}
              aria-label="Close legal notice"
              className="w-11 h-11 inline-flex items-center justify-center border border-brand-beige text-brand-charcoal hover:bg-brand-ivory transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 sm:p-8 overflow-y-auto space-y-4 text-sm text-brand-charcoal/85 leading-relaxed">
            {content.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            <div className="pt-4 border-t border-brand-beige text-xs text-brand-charcoal/70 space-y-1">
              <p>FSSAI Licence: {config.legal.fssaiLicense}</p>
              <p>GSTIN: {config.legal.gstin}</p>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default LegalDialog;
