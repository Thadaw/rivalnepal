import { useEffect } from "react";
import type { Product } from "@/features/catalog/types";
import { useRecentlyViewedStore } from "@/features/catalog/store/recently-viewed-store";

/** Records the open product in the local recently-viewed list. */
export function useRecordRecentlyViewed(product: Product | null | undefined) {
  const push = useRecentlyViewedStore((state) => state.push);

  useEffect(() => {
    if (product) push(product);
  }, [product, push]);
}
