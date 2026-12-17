import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEFAULT_RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { MenuItem, RestaurantConfig } from '../types/restaurant';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface StoredCartRow {
  id: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'maison_cart_v1';

export type LegalPageKind = 'privacy' | 'terms' | null;

interface RestaurantContextValue {
  config: RestaurantConfig;
  cart: CartEntry[];
  totalItems: number;
  subtotal: number;
  taxAmount: number;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: MenuItem) => void;
  updateQuantity: (itemId: string, delta: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  getItemQuantity: (itemId: string) => number;
  prefilledReservationNote: string;
  setPrefilledReservationNote: (note: string) => void;
  cartFeedback: string | null;
  activeLegalPage: LegalPageKind;
  openLegalPage: (kind: Exclude<LegalPageKind, null>) => void;
  closeLegalPage: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue | undefined>(undefined);

function loadPersistedCart(
  menuItems: MenuItem[],
  maxQuantityPerItem: number
): CartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const menuById = new Map(menuItems.map((m) => [m.id, m]));
    const validated: CartEntry[] = [];

    for (const row of parsed) {
      if (
        typeof row === 'object' &&
        row !== null &&
        'id' in row &&
        'quantity' in row &&
        typeof (row as StoredCartRow).id === 'string' &&
        typeof (row as StoredCartRow).quantity === 'number'
      ) {
        const menuItem = menuById.get((row as StoredCartRow).id);
        const qty = Math.floor((row as StoredCartRow).quantity);
        if (menuItem && qty > 0) {
          validated.push({
            item: menuItem,
            quantity: Math.min(qty, maxQuantityPerItem),
          });
        }
      }
    }
    return validated;
  } catch {
    return [];
  }
}

function savePersistedCart(cart: CartEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const compact: StoredCartRow[] = cart.map((entry) => ({
      id: entry.item.id,
      quantity: entry.quantity,
    }));
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage quota or private browsing write errors
  }
}

interface RestaurantProviderProps {
  config?: RestaurantConfig;
  children: React.ReactNode;
}

export function RestaurantProvider({
  config = DEFAULT_RESTAURANT_CONFIG,
  children,
}: RestaurantProviderProps) {
  const [cart, setCart] = useState<CartEntry[]>(() =>
    loadPersistedCart(config.menu.items, config.ordering.maxQuantityPerItem)
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [prefilledReservationNote, setPrefilledReservationNote] = useState('');
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageKind>(() => {
    if (typeof window === 'undefined') return null;
    if (window.location.pathname === '/privacy') return 'privacy';
    if (window.location.pathname === '/terms') return 'terms';
    return null;
  });

  useEffect(() => {
    const root = document.documentElement;
    const { colors, typography } = config.theme;
    root.style.setProperty('--color-charcoal', colors.charcoal);
    root.style.setProperty('--color-ivory', colors.ivory);
    root.style.setProperty('--color-gold', colors.gold);
    root.style.setProperty('--color-gold-accessible', colors.goldAccessible);
    root.style.setProperty('--color-gold-hover', colors.goldHover);
    root.style.setProperty('--color-beige', colors.beige);
    root.style.setProperty('--color-white', colors.white);
    root.style.setProperty('--color-surface-dark', colors.surfaceDark);
    root.style.setProperty('--color-surface-dark-elevated', colors.surfaceDarkElevated);
    root.style.setProperty('--color-success', colors.success);
    root.style.setProperty('--color-danger', colors.danger);
    root.style.setProperty('--font-serif', typography.serifFont);
    root.style.setProperty('--font-sans', typography.sansFont);
    document.title = config.seo.title;
  }, [config]);

  useEffect(() => {
    savePersistedCart(cart);
  }, [cart]);

  useEffect(() => {
    if (!cartFeedback) return;
    const timer = window.setTimeout(() => setCartFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [cartFeedback]);

  const addToCart = useCallback(
    (item: MenuItem) => {
      const maxQty = config.ordering.maxQuantityPerItem;
      setCart((prev) => {
        const existing = prev.find((entry) => entry.item.id === item.id);
        if (existing) {
          if (existing.quantity >= maxQty) {
            setCartFeedback(`Maximum ${maxQty} per dish reached for ${item.name}.`);
            return prev;
          }
          setCartFeedback(`Updated ${item.name} quantity to ${existing.quantity + 1}.`);
          return prev.map((entry) =>
            entry.item.id === item.id
              ? { ...entry, quantity: Math.min(maxQty, entry.quantity + 1) }
              : entry
          );
        }
        setCartFeedback(`Added ${item.name} to your order enquiry.`);
        return [...prev, { item, quantity: 1 }];
      });
    },
    [config.ordering.maxQuantityPerItem]
  );

  const updateQuantity = useCallback(
    (itemId: string, delta: number) => {
      const maxQty = config.ordering.maxQuantityPerItem;
      setCart((prev) =>
        prev
          .map((entry) => {
            if (entry.item.id !== itemId) return entry;
            const nextQty = Math.min(maxQty, entry.quantity + delta);
            return { ...entry, quantity: nextQty };
          })
          .filter((entry) => entry.quantity > 0)
      );
    },
    [config.ordering.maxQuantityPerItem]
  );

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartFeedback('Order enquiry bag cleared.');
  }, []);

  const getItemQuantity = useCallback(
    (itemId: string) => {
      return cart.find((entry) => entry.item.id === itemId)?.quantity ?? 0;
    },
    [cart]
  );

  const openLegalPage = useCallback((kind: Exclude<LegalPageKind, null>) => {
    setActiveLegalPage(kind);
  }, []);

  const closeLegalPage = useCallback(() => {
    setActiveLegalPage(null);
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname === '/privacy' || window.location.pathname === '/terms')
    ) {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  const { totalItems, subtotal, taxAmount, total } = useMemo(() => {
    const itemsCount = cart.reduce((acc, entry) => acc + entry.quantity, 0);
    const sub = cart.reduce(
      (acc, entry) => acc + entry.item.priceInr * entry.quantity,
      0
    );
    const tax = config.ordering.pricesIncludeGst
      ? 0
      : Math.round((sub * config.ordering.taxRatePercent) / 100);
    return {
      totalItems: itemsCount,
      subtotal: sub,
      taxAmount: tax,
      total: sub + tax,
    };
  }, [cart, config.ordering.pricesIncludeGst, config.ordering.taxRatePercent]);

  const value = useMemo<RestaurantContextValue>(
    () => ({
      config,
      cart,
      totalItems,
      subtotal,
      taxAmount,
      total,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      prefilledReservationNote,
      setPrefilledReservationNote,
      cartFeedback,
      activeLegalPage,
      openLegalPage,
      closeLegalPage,
    }),
    [
      config,
      cart,
      totalItems,
      subtotal,
      taxAmount,
      total,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getItemQuantity,
      prefilledReservationNote,
      cartFeedback,
      activeLegalPage,
      openLegalPage,
      closeLegalPage,
    ]
  );

  return (
    <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>
  );
}

export function useRestaurant(): RestaurantContextValue {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used inside RestaurantProvider');
  }
  return context;
}
