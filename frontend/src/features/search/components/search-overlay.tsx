import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { useProducts } from "@/features/catalog/hooks/use-products";
import { CATEGORIES } from "@/features/catalog/lib/catalog";
import { formatNPR } from "@/shared/lib/utils";

const MAX_RESULTS = 6;

/**
 * Dedicated search overlay with live suggestions over the local catalogue.
 * The API has no search endpoint, so matching runs client-side on the
 * already-fetched product list.
 */
export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { data: products = [] } = useProducts();

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return products
      .filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(needle))
      .slice(0, MAX_RESULTS);
  }, [query, products]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const needle = query.trim();
    if (!needle) return;
    onClose();
    navigate(`/shop?q=${encodeURIComponent(needle)}`);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Search the collection">
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="fade-in absolute inset-0 bg-black/60"
      />

      <div className="sheet-in absolute inset-x-0 top-0 max-h-[92vh] overflow-y-auto bg-black text-chalk">
        <div className="page-container py-5 md:py-7">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-chalk/60">Search the collection</p>
            <button
              type="button"
              onClick={onClose}
              className="grid h-9 w-9 place-items-center border border-chalk/25 transition hover:border-chalk"
              aria-label="Close search"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={submit} className="mt-5 flex items-center gap-3 border-b border-chalk/25 pb-3">
            <Search size={20} className="shrink-0 text-chalk/60" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tees, hoodies, jackets…"
              aria-label="Search products"
              className="w-full bg-transparent text-[clamp(1.2rem,3vw,1.9rem)] font-medium tracking-[-.01em] text-chalk outline-none placeholder:text-chalk/45"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="shrink-0 text-chalk/60 transition hover:text-chalk"
              >
                <X size={18} />
              </button>
            )}
          </form>

          {query.trim() === "" ? (
            <div className="mt-7 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="eyebrow text-chalk/55">Browse by category</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category.name}
                      to={`/shop?category=${encodeURIComponent(category.name)}`}
                      onClick={onClose}
                      className="border border-chalk/25 px-4 py-2.5 text-[10px] font-medium uppercase tracking-[.16em] text-chalk/75 transition hover:border-chalk hover:text-chalk"
                    >
                      {category.title}
                    </Link>
                  ))}
                </div>
              </div>
              <Link
                to="/shop"
                onClick={onClose}
                className="group flex w-fit items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-chalk/70 transition hover:text-chalk"
              >
                Shop everything
                <ArrowRight size={14} className="transition group-hover:translate-x-1" />
              </Link>
            </div>
          ) : results.length === 0 ? (
            <div className="mt-8 pb-4">
              <p className="text-[13px] text-chalk/65">No pieces match “{query.trim()}”.</p>
              <p className="mt-2 text-[12px] text-chalk/55">Try another word, or browse the full edit.</p>
            </div>
          ) : (
            <div className="mt-6 pb-4">
              <ul className="grid gap-1">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/product/${product.id}`}
                      onClick={onClose}
                      className="group flex items-center gap-4 px-2 py-3 transition hover:bg-chalk hover:text-black sm:px-3"
                    >
                      <img
                        src={product.image}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="h-[62px] w-[50px] shrink-0 bg-charcoal object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{product.name}</span>
                        <span className="mt-0.5 block text-[10px] uppercase tracking-[.16em] text-chalk/60 group-hover:text-black/60">
                          {product.category}
                        </span>
                      </span>
                      <span className="shrink-0 text-[12.5px] font-semibold">{formatNPR(product.price)}</span>
                      <ArrowRight
                        size={15}
                        className="hidden shrink-0 text-chalk/50 transition group-hover:text-black sm:block"
                      />
                    </Link>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
                }}
                className="mt-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-chalk/75 transition hover:text-chalk"
              >
                View all results for “{query.trim()}”
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
