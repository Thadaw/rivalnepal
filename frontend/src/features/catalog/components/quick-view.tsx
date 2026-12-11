import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useProduct } from "@/features/catalog/hooks/use-products";
import { useQuickViewStore } from "@/features/catalog/store/quick-view-store";
import { useCartStore } from "@/features/cart/store/cart-store";
import { useCartUiStore } from "@/features/cart/store/cart-ui";
import { LOW_STOCK_THRESHOLD } from "@/shared/lib/inventory";
import { formatNPR } from "@/shared/lib/utils";
import { Button } from "@/shared/components/ui/button";

/**
 * Quick view over the shared dialog primitives: pick colour and size and add
 * to the bag without leaving the grid. Full details stay one click away.
 */
export function QuickView() {
  const productId = useQuickViewStore((state) => state.productId);
  const close = useQuickViewStore((state) => state.close);
  const { data: product } = useProduct(productId ?? "");
  const addItem = useCartStore((state) => state.addItem);
  const setCartOpen = useCartUiStore((state) => state.setOpen);

  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setColor("");
    setSize("");
    setQuantity(1);
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [productId, close]);

  if (!productId || !product) return null;

  const availableSizes = color ? product.availableSizesByColor?.[color] : undefined;
  const isSizeAvailable = (candidate: string) => !availableSizes || availableSizes.includes(candidate);
  const variant =
    color && size ? product.variants?.find((entry) => entry.color === color && entry.size === size) : undefined;
  const selectedStock = variant?.stock;
  const soldOut = variant ? variant.stock === 0 : product.stock === 0;
  const maxQuantity = Math.min(10, Math.max(1, selectedStock ?? product.stock));

  function addToBag() {
    if (!color) return toast.error("Choose a colour first.");
    if (!size) return toast.error("Choose a size first.");
    const available = selectedStock ?? product!.stock;
    if (available < 1) return toast.error("This colour and size is sold out.");
    addItem(product!, size, color, Math.min(quantity, available));
    close();
    setCartOpen(true);
    toast.success(`${product!.name} added to your bag.`);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Quick view — ${product.name}`}>
      <button
        type="button"
        aria-label="Close quick view"
        onClick={close}
        className="fade-in absolute inset-0 bg-black/60"
      />
      {/* Flex-centered (not transform-centered) so the sheet-in animation can't clobber positioning. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
        <div className="sheet-in pointer-events-auto relative grid max-h-full w-full max-w-5xl grid-cols-1 overflow-y-auto bg-chalk sm:grid-cols-2">
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center border border-black/15 bg-chalk/90 transition hover:border-black"
          aria-label="Close quick view"
        >
          <X size={16} />
        </button>

        <div className="relative bg-ash">
          <img
            src={product.images?.[0] ?? product.image}
            alt={product.name}
            className="h-full max-h-[45vh] w-full object-cover sm:max-h-none sm:min-h-[540px]"
          />
          {product.badge && (
            <span className="absolute left-0 top-0 bg-noir px-3 py-2 text-[8px] font-semibold uppercase tracking-[.2em] text-chalk">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-col p-6 sm:p-8">
          <p className="text-[9px] font-medium uppercase tracking-[.24em] text-black/55">{product.category}</p>
          <h2 className="display mt-3 text-[clamp(1.6rem,3vw,2.2rem)] font-bold uppercase leading-[.95]">
            {product.name}
          </h2>
          <p className="mt-3 text-[17px] font-semibold">{formatNPR(product.price)}</p>
          <p className="mt-3 line-clamp-3 text-[12.5px] leading-6 text-black/55">{product.description}</p>

          <div className="mt-5">
            <p className="text-[9px] font-medium uppercase tracking-[.22em] text-black/55">
              Colour {color && <span className="text-black">— {color}</span>}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.colors.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setColor(option);
                    setQuantity(1);
                    if (size && !isSizeAvailable(size)) setSize("");
                  }}
                  aria-pressed={color === option}
                  className={`flex items-center gap-2 border px-2.5 py-2 text-[10px] font-medium uppercase tracking-[.1em] transition ${
                    color === option
                      ? "border-noir bg-noir text-chalk"
                      : "border-black/20 text-black/65 hover:border-noir hover:text-black"
                  }`}
                >
                  <span
                    className="h-3 w-3 border border-black/20"
                    style={{ background: product.colorHexes?.[option] ?? "#1c1c1a" }}
                  />
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[9px] font-medium uppercase tracking-[.22em] text-black/55">
              Size {size && <span className="text-black">— {size}</span>}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((option) => {
                const available = isSizeAvailable(option);
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={!available}
                    onClick={() => {
                      setSize(option);
                      setQuantity(1);
                    }}
                    aria-pressed={size === option}
                    className={`min-w-11 border px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[.1em] transition ${
                      size === option
                        ? "border-noir bg-noir text-chalk"
                        : available
                          ? "border-black/20 hover:border-noir"
                          : "cursor-not-allowed border-black/10 text-black/30 line-through"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-black/55" aria-live="polite">
              {variant ? (
                variant.stock === 0 ? (
                  <span className="font-semibold text-error">Sold out.</span>
                ) : variant.stock < LOW_STOCK_THRESHOLD ? (
                  <span className="font-semibold text-warning">Only {variant.stock} left.</span>
                ) : (
                  `${variant.stock} in stock.`
                )
              ) : (
                "Select a colour and size."
              )}
            </p>
          </div>

          <div className="mt-5 flex items-stretch gap-2">
            <div className="flex h-12 items-center border border-black/20">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="grid h-full w-10 place-items-center transition hover:bg-black/5 disabled:opacity-30"
                aria-label="Decrease quantity"
              >
                <Minus size={13} />
              </button>
              <span className="w-8 text-center text-[13px] font-semibold">{quantity}</span>
              <button
                type="button"
                disabled={quantity >= maxQuantity}
                onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                className="grid h-full w-10 place-items-center transition hover:bg-black/5 disabled:opacity-30"
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
            <Button size="lg" className="h-12 flex-1" onClick={addToBag} disabled={soldOut}>
              <ShoppingBag size={15} /> {soldOut ? "Sold out" : "Add to bag"}
            </Button>
          </div>

          <Link
            to={`/product/${product.id}`}
            onClick={close}
            className="mt-4 flex w-fit items-center gap-2 border-b border-black/25 pb-1 text-[10px] font-semibold uppercase tracking-[.18em] transition hover:border-black"
          >
            Full details <ArrowUpRight size={14} />
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
}
