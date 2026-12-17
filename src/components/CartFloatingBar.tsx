import { ShoppingBag } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatCurrency } from '../utils/formatters';

export function CartFloatingBar() {
  const { config, totalItems, total, isCartOpen, setIsCartOpen, cartFeedback } =
    useRestaurant();

  return (
    <>
      {cartFeedback && !isCartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-5 z-30 bg-brand-charcoal text-brand-ivory border border-brand-gold/50 px-4 py-2.5 text-xs shadow-lg max-w-xs"
        >
          {cartFeedback}
        </div>
      )}

      {totalItems > 0 && !isCartOpen && (
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label={`Open order enquiry bag with ${totalItems} items`}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 min-h-12 inline-flex items-center gap-3 px-5 py-3 bg-brand-charcoal text-brand-ivory border border-brand-gold/60 shadow-xl hover:bg-brand-charcoal/92 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold"
        >
          <ShoppingBag className="w-4 h-4 text-brand-gold" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wider uppercase tabular-nums">
            {config.navigation.orderBagLabel} ({totalItems}) ·{' '}
            {formatCurrency(total, config.menu.currencySymbol)}
          </span>
        </button>
      )}
    </>
  );
}
