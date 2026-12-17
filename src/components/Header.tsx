import { useEffect, useRef, useState } from 'react';
import { Menu as MenuIcon, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { scrollToSection } from '../utils/formatters';
import { BrandMark } from './BrandMark';

export function Header() {
  const { config, totalItems, setIsCartOpen } = useRestaurant();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('#home');

  const headerRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy for section links
  useEffect(() => {
    const sectionIds = config.navigation.links.map((link) => link.href.replace(/^#/, ''));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveHref(`#${visible[0].target.id}`);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [config.navigation.links]);

  // Mobile drawer: lock body scroll, close on Escape, outside click, or desktop resize
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (headerRef.current && target && !headerRef.current.contains(target)) {
        setMobileOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    window.addEventListener('resize', onResize);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    setActiveHref(href);
    scrollToSection(href, true);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isScrolled || mobileOpen
          ? 'bg-brand-ivory/95 backdrop-blur-md border-b border-brand-beige text-brand-charcoal'
          : 'bg-gradient-to-b from-brand-charcoal/80 via-brand-charcoal/40 to-transparent text-brand-white'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Lockup */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#home');
          }}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold"
        >
          <BrandMark
            monogram={config.brand.monogram}
            tone={isScrolled || mobileOpen ? 'dark' : 'light'}
          />
          <span className="font-editorial text-xl md:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0">
            {config.brand.name}
          </span>
        </a>

        {/* Zone 2: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {config.navigation.links.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className={`relative py-2 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-1 after:h-[1px] after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold ${
                  isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full'
                } ${
                  isScrolled
                    ? isActive
                      ? 'text-brand-charcoal after:bg-brand-gold-deep'
                      : 'text-brand-charcoal/78 hover:text-brand-charcoal after:bg-brand-gold-deep'
                    : isActive
                      ? 'text-brand-white after:bg-brand-gold'
                      : 'text-brand-ivory/88 hover:text-brand-white after:bg-brand-gold'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={config.navigation.primaryCtaHref}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(config.navigation.primaryCtaHref);
            }}
            className={`hidden md:inline-flex items-center justify-center min-h-11 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${
              isScrolled
                ? 'bg-brand-charcoal text-brand-ivory hover:bg-brand-gold-deep'
                : 'bg-brand-gold text-brand-charcoal hover:bg-brand-gold-hover'
            }`}
          >
            {config.navigation.primaryCtaLabel}
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 transition-colors focus-visible:outline-2 focus-visible:outline-brand-gold"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden bg-brand-ivory text-brand-charcoal border-t border-brand-beige px-5 py-6 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col divide-y divide-brand-beige"
          >
            {config.navigation.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={activeHref === link.href ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="min-h-11 flex items-center py-3 text-base font-medium text-brand-charcoal hover:text-brand-gold-deep transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={config.navigation.primaryCtaHref}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(config.navigation.primaryCtaHref);
              }}
              className="w-full min-h-11 inline-flex items-center justify-center bg-brand-charcoal text-brand-ivory px-5 py-3 text-xs font-semibold tracking-wider uppercase"
            >
              {config.navigation.primaryCtaLabel}
            </a>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setIsCartOpen(true);
              }}
              className="w-full min-h-11 inline-flex items-center justify-center border border-brand-charcoal/25 text-brand-charcoal px-5 py-3 text-xs font-semibold tracking-wider uppercase tabular-nums"
            >
              {config.navigation.orderBagLabel} ({totalItems})
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
