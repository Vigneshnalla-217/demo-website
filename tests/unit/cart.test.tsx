import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_RESTAURANT_CONFIG } from '../../src/config/restaurantConfig';
import { RestaurantProvider, useRestaurant } from '../../src/context/RestaurantContext';

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <RestaurantProvider config={DEFAULT_RESTAURANT_CONFIG}>{children}</RestaurantProvider>
  );
}

describe('cart state & localStorage persistence', () => {
  const firstDish = DEFAULT_RESTAURANT_CONFIG.menu.items[0];
  const secondDish = DEFAULT_RESTAURANT_CONFIG.menu.items[1];

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('adds, increments, decrements, removes, and clears dishes cleanly', () => {
    const { result } = renderHook(() => useRestaurant(), { wrapper });

    act(() => {
      result.current.addToCart(firstDish);
      result.current.addToCart(firstDish);
      result.current.addToCart(secondDish);
    });

    expect(result.current.totalItems).toBe(3);
    expect(result.current.getItemQuantity(firstDish.id)).toBe(2);
    expect(result.current.subtotal).toBe(firstDish.priceInr * 2 + secondDish.priceInr);

    act(() => {
      result.current.updateQuantity(firstDish.id, -1);
    });
    expect(result.current.getItemQuantity(firstDish.id)).toBe(1);

    act(() => {
      result.current.removeFromCart(secondDish.id);
    });
    expect(result.current.totalItems).toBe(1);

    act(() => {
      result.current.clearCart();
    });
    expect(result.current.cart).toEqual([]);
    expect(result.current.totalItems).toBe(0);
  });

  it('caps quantities at ordering.maxQuantityPerItem and validates stored localStorage items', () => {
    window.localStorage.setItem(
      'maison_cart_v1',
      JSON.stringify([
        { id: firstDish.id, quantity: 99 },
        { id: 'non-existent-dish-id', quantity: 3 },
        { id: secondDish.id, quantity: -2 },
      ])
    );

    const { result } = renderHook(() => useRestaurant(), { wrapper });
    expect(result.current.cart).toHaveLength(1);
    expect(result.current.getItemQuantity(firstDish.id)).toBe(
      DEFAULT_RESTAURANT_CONFIG.ordering.maxQuantityPerItem
    );

    act(() => {
      result.current.addToCart(firstDish);
    });
    expect(result.current.getItemQuantity(firstDish.id)).toBe(
      DEFAULT_RESTAURANT_CONFIG.ordering.maxQuantityPerItem
    );
  });
});
