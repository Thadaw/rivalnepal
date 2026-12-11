import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { ProductCard } from "@/features/catalog/components/product-card";
import { useWishlistStore } from "@/features/wishlist/store/wishlist-store";
import { Breadcrumbs } from "@/shared/components/layout/Breadcrumbs";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { Button } from "@/shared/components/ui/button";
import { usePageMeta } from "@/shared/hooks/usePageMeta";

export function WishlistPage() {
  const items = useWishlistStore((state) => state.items);
  usePageMeta({ description: "Pieces you saved on this device at RIVAL Nepal." });

  if (!items.length) {
    return (
      <PageContainer className="flex min-h-[64vh] flex-col items-center justify-center py-20 text-center">
        <span className="grid h-16 w-16 place-items-center border border-black/15">
          <Heart size={22} className="text-black/55" />
        </span>
        <p className="mt-7 eyebrow text-black/55">Wishlist</p>
        <h1 className="mt-4 text-[clamp(2.6rem,7vw,5rem)] font-bold uppercase leading-[.86]">
          Nothing saved.
          <br />
          Yet.
        </h1>
        <p className="mt-5 max-w-sm text-[13px] leading-6 text-black/55">
          Tap the heart on any piece to keep it here for later. Your list stays on this device.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link to="/shop">
            Browse the collection <ArrowRight size={15} />
          </Link>
        </Button>
      </PageContainer>
    );
  }

  return (
    <div className="bg-white">
      <PageContainer className="border-b border-black/10 pb-10 pt-8 md:pb-14 md:pt-12">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
        <div className="mt-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-black/55">Saved on this device</p>
            <h1 className="mt-4 text-[clamp(3rem,8vw,6rem)] font-bold uppercase leading-[.82]">Wishlist</h1>
          </div>
          <p className="text-[10px] uppercase tracking-[.2em] text-black/55">
            {items.length} {items.length === 1 ? "piece" : "pieces"} saved
          </p>
        </div>
      </PageContainer>

      <PageContainer className="py-10 md:py-14">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-12">
          {items.map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 4} />
          ))}
        </div>

        <div className="mt-16 border-t border-black/10 pt-8 text-center">
          <Link
            to="/shop"
            className="link-underline inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em]"
          >
            Continue shopping <ArrowRight size={13} />
          </Link>
        </div>
      </PageContainer>
    </div>
  );
}
