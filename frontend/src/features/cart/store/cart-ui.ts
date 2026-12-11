import { create } from "zustand";

type CartUiState = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

/** Transient UI state for the slide-out bag — never persisted. */
export const useCartUiStore = create<CartUiState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
