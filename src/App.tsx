import { lazy, Suspense } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { MotionConfig } from 'motion/react';
import { About } from './components/About';
import { CartFloatingBar } from './components/CartFloatingBar';
import { Contact } from './components/Contact';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Gallery } from './components/Gallery';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Menu } from './components/Menu';
import { Offers } from './components/Offers';
import { Reservation } from './components/Reservation';
import { SignatureDishes } from './components/SignatureDishes';
import { Testimonials } from './components/Testimonials';
import { DEFAULT_RESTAURANT_CONFIG } from './config/restaurantConfig';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';

const CartDrawer = lazy(() => import('./components/CartDrawer'));
const LegalDialog = lazy(() => import('./components/LegalDialog'));

function AppOverlays() {
  const { isCartOpen, activeLegalPage } = useRestaurant();
  return (
    <>
      <CartFloatingBar />
      {isCartOpen && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}
      {activeLegalPage !== null && (
        <Suspense fallback={null}>
          <LegalDialog />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RestaurantProvider config={DEFAULT_RESTAURANT_CONFIG}>
          <div className="min-h-screen flex flex-col bg-brand-ivory text-brand-charcoal">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:min-h-11 focus:px-5 focus:py-3 focus:bg-brand-charcoal focus:text-brand-ivory focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wider focus:outline-2 focus:outline-brand-gold"
            >
              Skip to main content
            </a>
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              <Hero />
              <About />
              <SignatureDishes />
              <Menu />
              <Offers />
              <Gallery />
              <Testimonials />
              <Reservation />
              <Contact />
            </main>
            <Footer />
            <AppOverlays />
          </div>
          <Analytics />
          <SpeedInsights />
        </RestaurantProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
