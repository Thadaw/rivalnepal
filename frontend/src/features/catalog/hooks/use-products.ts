import { useQuery } from "@tanstack/react-query";
import { getProduct, getProducts } from "@/features/catalog/api/products.api";

export const productKeys = {
  all: ["products"] as const,
  detail: (id: string) => ["products", id] as const,
};

/** Errors are surfaced to the UI (with a retry) rather than hidden behind fake catalogue data. */
export function useProducts() {
  return useQuery({
    queryKey: productKeys.all,
    queryFn: getProducts,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
    enabled: Boolean(id),
  });
}
