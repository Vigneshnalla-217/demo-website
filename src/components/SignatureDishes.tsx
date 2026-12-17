import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatCurrency, scrollToSection } from '../utils/formatters';
import { DietaryMark } from './DietaryMark';
import { EditorialImage } from './EditorialImage';

export function SignatureDishes() {
  const {
    config,
    addToCart,
    updateQuantity,
    getItemQuantity,
    totalItems,
    setIsCartOpen,
  } = useRestaurant();

  const signatureItems = config.menu.items.filter((item) => item.isSignature).slice(0, 4);

  return (
    <section
      id="signatures"
      aria-labelledby="signatures-heading"
      className="bg-brand-white text-brand-charcoal py-20 md:py-28 border-b border-brand-beige"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep mb-3">
              {config.signatureDishes.eyebrow}
            </p>
            <h2
              id="signatures-heading"
              className="font-editorial text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-tight text-brand-charcoal mb-3"
              style={{ textWrap: 'balance' }}
            >
              {config.signatureDishes.heading}
            </h2>
            <p className="text-sm sm:text-base text-brand-charcoal/72 leading-relaxed">
              {config.signatureDishes.intro}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="#menu"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#menu');
              }}
              className="min-h-11 inline-flex items-center text-xs font-semibold tracking-wider uppercase text-brand-charcoal border-b border-brand-charcoal/40 hover:border-brand-gold-deep hover:text-brand-gold-deep transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
            >
              {config.signatureDishes.exploreLinkLabel}
            </a>
            {totalItems > 0 && (
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="min-h-11 inline-flex items-center gap-2 px-4 py-2.5 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 hover:bg-brand-charcoal/85 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
                <span className="tabular-nums">
                  {config.navigation.orderBagLabel} ({totalItems})
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {signatureItems.map((dish, idx) => {
            const qty = getItemQuantity(dish.id);
            const highlightLabel = dish.isBestseller
              ? config.signatureDishes.bestsellerLabel
              : dish.isChefSpecial
                ? config.signatureDishes.chefSpecialLabel
                : dish.courseNote;

            return (
              <motion.article
                key={dish.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group flex flex-col bg-brand-ivory/55 border border-brand-beige transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-brand-beige">
                  <EditorialImage
                    imageKey={dish.imageKey}
                    alt={dish.imageAlt}
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                    fallbackTitle={dish.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <DietaryMark dietary={dish.dietary} />
                      {highlightLabel && (
                        <span className="text-[11px] font-semibold tracking-wider uppercase text-brand-gold-deep">
                          {highlightLabel}
                        </span>
                      )}
                    </div>

                    <h3 className="font-editorial text-2xl font-medium leading-snug text-brand-charcoal mb-2">
                      {dish.name}
                    </h3>

                    <p className="text-sm text-brand-charcoal/75 leading-relaxed mb-5">
                      {dish.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-brand-beige flex items-center justify-between gap-3">
                    <span className="text-base font-semibold text-brand-charcoal tabular-nums">
                      {formatCurrency(dish.priceInr, config.menu.currencySymbol)}
                    </span>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addToCart(dish)}
                        className="min-h-11 px-4 py-2 bg-brand-charcoal text-brand-ivory text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 hover:bg-brand-gold-deep transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
                      >
                        {config.signatureDishes.addButtonLabel}
                      </button>
                    ) : (
                      <div className="inline-flex items-center border border-brand-charcoal bg-brand-white">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${dish.name}`}
                          onClick={() => updateQuantity(dish.id, -1)}
                          className="w-11 h-11 inline-flex items-center justify-center text-brand-charcoal hover:bg-brand-beige/50 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${dish.name}`}
                          onClick={() => updateQuantity(dish.id, 1)}
                          className="w-11 h-11 inline-flex items-center justify-center text-brand-charcoal hover:bg-brand-beige/50 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold-deep"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
