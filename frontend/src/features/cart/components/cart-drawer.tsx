import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCartStore } from "@/features/cart/store/cart-store";
import { useCartUiStore } from "@/features/cart/store/cart-ui";
import { formatNPR } from "@/shared/lib/utils";

export function CartDrawer() {
  const open = useCartUiStore((state) => state.open);
  const setOpen = useCartUiStore((state) => state.setOpen);
  const { items, removeItem, changeQuantity } = useCartStore();
  const navigate = useNavigate();

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  if (!open) return null;

  function goTo(path: string) {
    setOpen(false);
    navigate(path);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        aria-label="Close bag"
        onClick={() => setOpen(false)}
        className="fade-in absolute inset-0 bg-black/55"
      />
      <div className="drawer-in absolute inset-y-0 right-0 flex w-[min(420px,92vw)] flex-col bg-chalk text-black shadow-[0_0_80px_rgba(0,0,0,.35)]">
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
          <p className="flex items-baseline gap-2 text-[11px] font-semibold uppercase tracking-[.2em]">
            Your bag
            <span className="text-black/55">— {pieces} {pieces === 1 ? "piece" : "pieces"}</span>
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-9 w-9 place-items-center border border-black/15 transition hover:border-black"
            aria-label="Close bag"
          >
            <X size={16} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-14 w-14 place-items-center border border-black/15">
              <ShoppingBag size={20} className="text-black/55" />
            </span>
            <p className="mt-6 eyebrow text-black/55">Your bag is empty</p>
            <h2 className="mt-3 text-3xl font-bold uppercase leading-[.9]">
              Nothing
              <br />
              here. Yet.
            </h2>
            <p className="mt-3 max-w-[16rem] text-[12px] leading-6 text-black/55">
              Start with a category or browse the full edit.
            </p>
            <button
              type="button"
              onClick={() => goTo("/shop")}
              className="mt-7 inline-flex h-12 items-center gap-3 bg-noir px-7 text-[10px] font-semibold uppercase tracking-[.2em] text-chalk transition hover:bg-graphite"
            >
              Shop now <ArrowRight size={14} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5">
              {items.map((item) => {
                const variant = item.product.variants?.find(
                  (entry) => entry.color === item.color && entry.size === item.size,
                );
                const maxQuantity = Math.min(10, Math.max(1, variant?.stock ?? 10));
                return (
                  <div
                    key={`${item.product.id}-${item.size}-${item.color}`}
                    className="flex gap-4 border-b border-black/10 py-5"
                  >
                    <Link
                      to={`/product/${item.product.id}`}
                      onClick={() => setOpen(false)}
                      className="block w-[76px] shrink-0 overflow-hidden bg-ash"
                      aria-label={`View ${item.product.name}`}
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.product.id}`}
                            onClick={() => setOpen(false)}
                            className="block truncate text-[12.5px] font-medium uppercase tracking-[.04em] hover:underline"
                          >
                            {item.product.name}
                          </Link>
                          <p className="mt-1 text-[10px] uppercase tracking-[.14em] text-black/55">
                            {item.color} / {item.size}
                          </p>
                          {variant && variant.stock === 0 && (
                            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[.14em] text-error">
                              Out of stock
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 text-[12.5px] font-semibold">
                          {formatNPR(item.product.price * item.quantity)}
                        </p>
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div className="flex h-9 items-center border border-black/20">
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() => changeQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                            className="grid h-full w-8 place-items-center transition hover:bg-black/5 disabled:opacity-30"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-7 text-center text-[12px] font-semibold">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={item.quantity >= maxQuantity}
                            onClick={() => changeQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                            className="grid h-full w-8 place-items-center transition hover:bg-black/5 disabled:opacity-30"
                            aria-label={`Increase quantity of ${item.product.name}`}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product.id, item.size, item.color)}
                          className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[.18em] text-black/55 transition hover:text-black"
                        >
                          <Trash2 size={11} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-black/10 px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] uppercase tracking-[.2em] text-black/55">Subtotal</span>
                <strong className="display text-xl font-bold">{formatNPR(subtotal)}</strong>
              </div>
              <p className="mt-1.5 text-[10px] uppercase leading-4 tracking-[.1em] text-black/55">
                Delivery is calculated at checkout by area.
              </p>

              <div className="mt-4 grid gap-2">
                <button
                  type="button"
                  onClick={() => goTo("/checkout")}
                  className="flex h-12 w-full items-center justify-center gap-2 bg-noir text-[10px] font-semibold uppercase tracking-[.2em] text-chalk transition hover:bg-graphite"
                >
                  Checkout <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => goTo("/cart")}
                  className="flex h-11 w-full items-center justify-center border border-black/25 text-[10px] font-semibold uppercase tracking-[.2em] transition hover:border-black"
                >
                  View bag
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
