import { RefreshCw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

/** Shown when the catalogue request fails, so the UI never pretends stale/fake data is live. */
export function CatalogError({ onRetry, compact = false }: { onRetry: () => void; compact?: boolean }) {
  return (
    <div role="alert" className={compact ? "border border-dashed border-black/20 px-6 py-10 text-center" : "border border-dashed border-black/20 px-6 py-16 text-center"}>
      <h2 className="text-2xl font-bold uppercase">We couldn&rsquo;t load the collection.</h2>
      <p className="mx-auto mt-2 max-w-sm text-[12px] leading-6 text-black/55">
        The shop is having a moment. Check your connection and try again.
      </p>
      <Button size="sm" variant="outline" className="mt-6" onClick={() => onRetry()}>
        <RefreshCw size={13} /> Try again
      </Button>
    </div>
  );
}
