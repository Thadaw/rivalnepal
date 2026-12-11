import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/features/catalog/types";

const MAX_ITEMS = 12;

type RecentlyViewedState = {
  items: Product[];
  push: (product: Product) => void;
};

/** Local, device-only history used for the "recently viewed" rails. */
export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      push: (product) =>
        set((state) => {
          const without = state.items.filter((item) => item.id !== product.id);
          return { items: [product, ...without].slice(0, MAX_ITEMS) };
        }),
    }),
    { name: "rival-recently-viewed" },
  ),
);
