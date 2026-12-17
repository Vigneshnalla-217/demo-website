import { ArrowDown, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { scrollToSection } from '../utils/formatters';
import { deriveHeroHoursSummary } from '../utils/hours';
import { EditorialImage } from './EditorialImage';

export function Hero() {
  const { config } = useRestaurant();
  const hoursSummary = deriveHeroHoursSummary(config.openingHoursSchedule);

  return (
    <section
      id="home"
      aria-label="Welcome"
      className="relative min-h-[88vh] lg:min-h-[94vh] flex items-end bg-brand-charcoal text-brand-white overflow-hidden"
    >
      {/* Background Photographic Canvas */}
      <div className="absolute inset-0">
        <EditorialImage
          imageKey={config.hero.imageKey}
          alt={config.hero.imageAlt}
          sizes="100vw"
          fallbackTitle={config.brand.name}
          priority
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/92 via-brand-charcoal/48 to-brand-charcoal/55"
        />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-28 pb-12 md:pb-16 lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-brand-beige tracking-wide mb-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
              <span>{config.hero.locationLabel}</span>
            </span>
            <span aria-hidden="true" className="text-brand-gold/70">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-brand-gold" aria-hidden="true" />
              <span>{hoursSummary}</span>
            </span>
          </div>

          <h1
            className="font-editorial text-[clamp(2.75rem,5.4vw,4.85rem)] font-medium leading-[1.03] tracking-tight text-brand-white mb-5"
            style={{ textWrap: 'balance' }}
          >
            {config.hero.headline}
          </h1>

          <p className="text-base sm:text-lg text-brand-ivory/88 leading-relaxed max-w-xl mb-8">
            {config.hero.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={config.hero.primaryCtaHref}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(config.hero.primaryCtaHref);
              }}
              className="min-h-12 inline-flex items-center justify-center px-7 py-3.5 bg-brand-gold text-brand-charcoal text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 hover:bg-brand-gold-hover transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-white"
            >
              {config.hero.primaryCtaLabel}
            </a>

            <a
              href={config.hero.secondaryCtaHref}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(config.hero.secondaryCtaHref);
              }}
              className="min-h-12 inline-flex items-center justify-center px-7 py-3.5 border border-brand-ivory/45 bg-brand-charcoal/35 backdrop-blur-sm text-brand-white text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 hover:bg-brand-white/12 hover:border-brand-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              {config.hero.secondaryCtaLabel}
            </a>
          </div>
        </motion.div>

        {/* Bottom Scroll Indicator */}
        <div className="mt-10 pt-6 border-t border-brand-white/15 flex items-center justify-between gap-6 text-xs text-brand-beige/85">
          <span>{config.brand.tagline}</span>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#about');
            }}
            className="hidden sm:inline-flex items-center gap-2 min-h-11 whitespace-nowrap shrink-0 text-brand-gold hover:text-brand-white transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold"
          >
            <span>{config.hero.scrollPrompt}</span>
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
