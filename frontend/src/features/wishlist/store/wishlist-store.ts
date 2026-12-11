import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/features/catalog/types";

/**
 * Wishlist lives on the device: the API has no wishlist endpoint yet, so the
 * list is persisted locally and never sent to the backend.
 */
type WishlistState = {
  items: Product[];
  toggle: (product: Product) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      items: [],
      toggle: (product) =>
        set((state) =>
          state.items.some((item) => item.id === product.id)
            ? { items: state.items.filter((item) => item.id !== product.id) }
            : { items: [product, ...state.items] },
        ),
      remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "rival-wishlist" },
  ),
);

export const useWishlistHas = (id: string) => useWishlistStore((state) => state.items.some((item) => item.id === id));
