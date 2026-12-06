import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { CatalogStats, MenuItem } from '../types/menu';
import { CartItem, CartItemOptions } from '../types/cart';
import { Order, CustomerInfo, PickupDetails } from '../types/order';
import { INITIAL_MENU_ITEMS } from '../data/menuData';
import {
  computeLocalStats,
  createMenuItemApi,
  deleteMenuItemApi,
  fetchMenuFromApi,
  getEffectivePrice,
  toggleAvailabilityApi,
  updateMenuItemApi,
} from '../lib/menuApi';

interface CartContextType {
  cartItems: CartItem[];
  menuItems: MenuItem[];
  catalogStats: CatalogStats;
  isMenuLoading: boolean;
  menuError: string | null;
  activeOrder: Order | null;
  addToCart: (product: MenuItem, options: CartItemOptions, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  tax: number;
  totalAmount: number;
  totalItemsCount: number;
  placeOrder: (customer: CustomerInfo, pickup: PickupDetails) => Order;
  // Admin / Owner Catalog management
  refreshMenu: () => Promise<void>;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<MenuItem>;
  updateMenuItem: (item: MenuItem) => Promise<MenuItem>;
  deleteMenuItem: (id: string) => Promise<void>;
  toggleItemAvailability: (id: string) => Promise<MenuItem>;
  toggleDailySpecial: (id: string) => Promise<MenuItem>;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'brew_and_bite_cart';

// Helper to calculate unit price with options using effective price (specialPrice if active)
const calculateUnitPrice = (product: MenuItem, options: CartItemOptions): number => {
  let base = getEffectivePrice(product);
  if (options.size) {
    base += options.size.priceModifier;
  }
  if (options.milk) {
    base += options.milk.priceModifier;
  }
  if (options.extras && options.extras.length > 0) {
    const extrasCost = options.extras.reduce((sum, ext) => sum + ext.price, 0);
    base += extrasCost;
  }
  return Math.round(base * 100) / 100;
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [catalogStats, setCatalogStats] = useState<CatalogStats>(() =>
    computeLocalStats(INITIAL_MENU_ITEMS)
  );
  const [isMenuLoading, setIsMenuLoading] = useState<boolean>(true);
  const [menuError, setMenuError] = useState<string | null>(null);

  // Cart State
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse cart items from storage', e);
      }
    }
    return [];
  });

  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // Sync cart items with latest menu data (prices, specials, sold-out status)
  const syncCartWithMenu = useCallback((latestMenu: MenuItem[]) => {
    const menuById = new Map(latestMenu.map((item) => [item.id, item]));
    setCartItems((prev) =>
      prev.map((cartItem) => {
        const latestProduct = menuById.get(cartItem.product.id);
        if (!latestProduct) return cartItem;
        const unitPrice = calculateUnitPrice(latestProduct, cartItem.selectedOptions);
        return {
          ...cartItem,
          product: latestProduct,
          unitPrice,
          totalPrice: Math.round(unitPrice * cartItem.quantity * 100) / 100,
        };
      })
    );
  }, []);

  const refreshMenu = useCallback(async () => {
    setIsMenuLoading(true);
    setMenuError(null);
    try {
      const data = await fetchMenuFromApi();
      setMenuItems(data.items);
      setCatalogStats(data.stats);
      syncCartWithMenu(data.items);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the Brew & Bite catalog server.';
      setMenuError(message);
    } finally {
      setIsMenuLoading(false);
    }
  }, [syncCartWithMenu]);

  useEffect(() => {
    void refreshMenu();
  }, [refreshMenu]);

  // Persist cart in LocalStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Helper to generate unique cart item ID based on item ID + options
  const generateCartItemId = (product: MenuItem, options: CartItemOptions): string => {
    const sizeId = options.size?.id || 'none';
    const milkId = options.milk?.id || 'none';
    const sugarId = options.sugar?.id || 'none';
    const extraIds = options.extras?.map((e) => e.id).sort().join(',') || 'none';
    return `${product.id}_${sizeId}_${milkId}_${sugarId}_${extraIds}`;
  };

  const addToCart = (product: MenuItem, options: CartItemOptions, quantity: number = 1) => {
    const cartItemId = generateCartItemId(product, options);
    const unitPrice = calculateUnitPrice(product, options);

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartItemId === cartItemId);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          product,
          unitPrice,
          quantity: newQty,
          totalPrice: Math.round(newQty * unitPrice * 100) / 100,
        };
        return updated;
      }
      const newItem: CartItem = {
        cartItemId,
        product,
        quantity,
        selectedOptions: options,
        unitPrice,
        totalPrice: Math.round(quantity * unitPrice * 100) / 100,
      };
      return [...prev, newItem];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId === cartItemId) {
          return {
            ...item,
            quantity,
            totalPrice: Math.round(quantity * item.unitPrice * 100) / 100,
          };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const tax = subtotal * 0.08; // 8% sales tax
  const totalAmount = subtotal + tax;
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = (customer: CustomerInfo, pickup: PickupDetails): Order => {
    const orderId = Math.floor(100000 + Math.random() * 900000).toString();
    const newOrder: Order = {
      id: orderId,
      items: [...cartItems],
      customer,
      pickup,
      subtotal,
      tax,
      totalAmount,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    setActiveOrder(newOrder);
    clearCart();
    return newOrder;
  };

  // Owner Admin functions synced with /api/menu
  const addMenuItem = async (itemData: Omit<MenuItem, 'id'>): Promise<MenuItem> => {
    setMenuError(null);
    try {
      const { item, stats } = await createMenuItemApi(itemData);
      setMenuItems((prev) => {
        const next = [item, ...prev];
        syncCartWithMenu(next);
        return next;
      });
      setCatalogStats(stats);
      return item;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create menu item.';
      setMenuError(message);
      throw err;
    }
  };

  const updateMenuItem = async (updatedItem: MenuItem): Promise<MenuItem> => {
    setMenuError(null);
    try {
      const { item, stats } = await updateMenuItemApi(updatedItem);
      setMenuItems((prev) => {
        const next = prev.map((entry) => (entry.id === item.id ? item : entry));
        syncCartWithMenu(next);
        return next;
      });
      setCatalogStats(stats);
      return item;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update menu item.';
      setMenuError(message);
      throw err;
    }
  };

  const deleteMenuItem = async (id: string): Promise<void> => {
    setMenuError(null);
    try {
      const { stats } = await deleteMenuItemApi(id);
      setMenuItems((prev) => prev.filter((entry) => entry.id !== id));
      setCatalogStats(stats);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete menu item.';
      setMenuError(message);
      throw err;
    }
  };

  const toggleItemAvailability = async (id: string): Promise<MenuItem> => {
    setMenuError(null);
    try {
      const { item, stats } = await toggleAvailabilityApi(id);
      setMenuItems((prev) => {
        const next = prev.map((entry) => (entry.id === item.id ? item : entry));
        syncCartWithMenu(next);
        return next;
      });
      setCatalogStats(stats);
      return item;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to toggle item availability.';
      setMenuError(message);
      throw err;
    }
  };

  const toggleDailySpecial = async (id: string): Promise<MenuItem> => {
    const existing = menuItems.find((entry) => entry.id === id);
    if (!existing) {
      throw new Error(`Menu item "${id}" not found.`);
    }
    const nextIsSpecial = !existing.isDailySpecial;
    const updatedPayload: MenuItem = {
      ...existing,
      isDailySpecial: nextIsSpecial,
      specialPrice: nextIsSpecial ? existing.specialPrice : undefined,
      specialTagline: nextIsSpecial ? existing.specialTagline : undefined,
    };
    return updateMenuItem(updatedPayload);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        menuItems,
        catalogStats,
        isMenuLoading,
        menuError,
        activeOrder,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        tax,
        totalAmount,
        totalItemsCount,
        placeOrder,
        refreshMenu,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        toggleDailySpecial,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
