import { motion } from 'motion/react';
import { useRestaurant } from '../context/RestaurantContext';
import { EditorialImage } from './EditorialImage';

export function About() {
  const { config } = useRestaurant();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-brand-ivory text-brand-charcoal py-20 md:py-28 border-b border-brand-beige"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="relative overflow-hidden bg-brand-beige aspect-[3/4] lg:flex-1">
              <EditorialImage
                imageKey={config.about.imageKey}
                alt={config.about.imageAlt}
                sizes="(min-width: 1024px) 42vw, 100vw"
                fallbackTitle={config.brand.name}
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
            </div>
            <p className="mt-3 text-xs text-brand-charcoal/70 tracking-wide">
              {config.about.caption}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-gold-deep mb-4">
                {config.about.eyebrow}
              </p>

              <h2
                id="about-heading"
                className="font-editorial text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.08] tracking-tight text-brand-charcoal mb-7"
                style={{ textWrap: 'balance' }}
              >
                {config.about.heading}
              </h2>

              <div className="space-y-5 text-[15px] sm:text-base text-brand-charcoal/80 leading-[1.7] max-w-2xl">
                {config.about.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-brand-beige grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {config.about.pillars.map((pillar) => (
                <div key={pillar.index} className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-editorial text-lg text-brand-gold-deep tabular-nums">
                      {pillar.index}.
                    </span>
                    <h3 className="font-editorial text-xl font-semibold text-brand-charcoal">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="text-sm text-brand-charcoal/75 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
