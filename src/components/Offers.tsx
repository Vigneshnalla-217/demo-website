import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { scrollToSection } from '../utils/formatters';
import { EditorialImage } from './EditorialImage';

export function Offers() {
  const { config, setPrefilledReservationNote } = useRestaurant();

  if (config.offers.items.length === 0) {
    return null;
  }

  const handleOfferInquiry = (inquiryNote: string) => {
    setPrefilledReservationNote(inquiryNote);
    scrollToSection('#reservations');
  };

  return (
    <section
      id="offers"
      aria-labelledby="offers-heading"
      className="bg-brand-charcoal text-brand-ivory py-20 md:py-28 border-b border-brand-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-8 border-b border-brand-white/12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold mb-3">
              {config.offers.eyebrow}
            </p>
            <h2
              id="offers-heading"
              className="font-editorial text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] tracking-tight text-brand-white mb-3"
              style={{ textWrap: 'balance' }}
            >
              {config.offers.heading}
            </h2>
            <p className="text-sm sm:text-base text-brand-beige/80 leading-relaxed">
              {config.offers.intro}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {config.offers.items.map((offer, idx) => (
            <motion.article
              key={offer.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group bg-brand-surface-dark border border-brand-white/12 flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-brand-surface-dark-elevated">
                <EditorialImage
                  imageKey={offer.imageKey}
                  alt={offer.imageAlt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  fallbackTitle={offer.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-transparent to-transparent"
                />
              </div>

              <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
                    <span className="font-semibold tracking-[0.14em] uppercase text-brand-gold">
                      {offer.kicker}
                    </span>
                    <span className="text-brand-beige/75 tabular-nums">
                      {offer.availability}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-brand-white leading-snug mb-1.5">
                    {offer.title}
                  </h3>
                  <p className="text-sm text-brand-gold mb-3">{offer.subtitle}</p>
                  <p className="text-sm text-brand-beige/80 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-brand-white/12 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-sm font-medium text-brand-white tabular-nums">
                    {offer.priceLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleOfferInquiry(offer.inquiryNote)}
                    className="min-h-11 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-brand-gold hover:text-brand-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-brand-gold"
                  >
                    <span>{config.offers.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
