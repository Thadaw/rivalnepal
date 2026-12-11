import { create } from "zustand";

type QuickViewState = {
  productId: string | null;
  open: (productId: string) => void;
  close: () => void;
};

/** Which product the shared quick-view dialog is showing. */
export const useQuickViewStore = create<QuickViewState>((set) => ({
  productId: null,
  open: (productId) => set({ productId }),
  close: () => set({ productId: null }),
}));
