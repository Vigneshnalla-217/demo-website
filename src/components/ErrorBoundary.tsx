import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { DEFAULT_RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { buildWhatsAppUrl, isPlaceholderValue } from '../utils/formatters';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application render error:', error, info.componentStack);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { brand, contact } = DEFAULT_RESTAURANT_CONFIG;
    const whatsappUrl = buildWhatsAppUrl(
      contact.whatsappNumber,
      `Hello ${brand.name}, I need assistance with a reservation or menu enquiry.`
    );
    const hasPhone = !isPlaceholderValue(contact.phoneRaw);

    return (
      <div className="min-h-screen bg-brand-ivory text-brand-charcoal flex items-center justify-center px-6 py-16">
        <div className="max-w-lg w-full bg-brand-white border border-brand-beige p-8 sm:p-10 space-y-5 text-center">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep">
            {brand.name}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-brand-charcoal">
            Something interrupted this page.
          </h1>
          <p className="text-sm text-brand-charcoal/75 leading-relaxed">
            Please reload the page or reach our hospitality desk directly using the phone
            or WhatsApp options below.
          </p>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto min-h-11 px-6 py-2.5 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase hover:bg-brand-gold-deep transition-colors"
            >
              Reload Page
            </button>

            {hasPhone && (
              <a
                href={`tel:${contact.phoneRaw}`}
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-brand-charcoal/30 text-xs font-semibold tracking-wider uppercase"
              >
                <Phone className="w-4 h-4 text-brand-gold-deep" aria-hidden="true" />
                <span>{contact.phoneDisplay}</span>
              </a>
            )}

            {whatsappUrl !== '#contact' && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-brand-charcoal/30 text-xs font-semibold tracking-wider uppercase"
              >
                <MessageCircle
                  className="w-4 h-4 text-brand-gold-deep"
                  aria-hidden="true"
                />
                <span>WhatsApp Desk</span>
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }
}
