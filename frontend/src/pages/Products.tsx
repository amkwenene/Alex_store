import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { catalogApi } from "../api";
import { ProductCard } from "../components/ProductCard";
import { Pagination } from "../components/Pagination";
import { Button, EmptyState, Input, Select, Spinner } from "../components/ui";
import { formatZAR } from "../lib/format";

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "featured";
  const page = Number(searchParams.get("page") ?? 0);
  const minPriceParam = searchParams.get("minPrice") ?? "";
  const maxPriceParam = searchParams.get("maxPrice") ?? "";

  const [minPrice, setMinPrice] = useState(minPriceParam);
  const [maxPrice, setMaxPrice] = useState(maxPriceParam);

  useEffect(() => {
    setMinPrice(minPriceParam);
    setMaxPrice(maxPriceParam);
  }, [minPriceParam, maxPriceParam]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", { search, category, sort, page, minPriceParam, maxPriceParam }],
    queryFn: () =>
      catalogApi.products({
        search: search || undefined,
        category: category || undefined,
        sort,
        page,
        size: 12,
        minPrice: minPriceParam ? Number(minPriceParam) : undefined,
        maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: catalogApi.categories,
  });

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  };

  const applyPrice = () => {
    const next = new URLSearchParams(searchParams);
    if (minPrice) next.set("minPrice", minPrice); else next.delete("minPrice");
    if (maxPrice) next.set("maxPrice", maxPrice); else next.delete("maxPrice");
    next.delete("page");
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams(new URLSearchParams());

  const activeCategory = categories.find((item) => item.slug === category);
  const hasFilters = !!(search || category || minPriceParam || maxPriceParam);

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Categories</h3>
        <div className="space-y-1">
          <button
            onClick={() => updateParam("category", null)}
            className={`block w-full rounded px-2 py-1.5 text-left text-sm ${!category ? "bg-brand-light font-semibold text-brand-dark" : "text-ink hover:bg-page"}`}
          >
            All categories
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              onClick={() => updateParam("category", item.slug)}
              className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-sm ${category === item.slug ? "bg-brand-light font-semibold text-brand-dark" : "text-ink hover:bg-page"}`}
            >
              <span>{item.name}</span>
              <span className="text-[10px] text-muted">{item.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Price (ZAR)</h3>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            className="h-9"
          />
          <span className="text-muted">-</span>
          <Input
            type="number"
            min={0}
            placeholder="Max"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="h-9"
          />
        </div>
        <Button size="sm" variant="secondary" className="mt-2 w-full" onClick={applyPrice}>
          Apply price
        </Button>
      </div>

      {hasFilters && (
        <Button size="sm" variant="ghost" className="w-full text-price" onClick={clearFilters}>
          <X size={14} /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <nav className="mb-3 text-xs text-muted">
        <Link to="/" className="hover:text-brand">Home</Link>
        <span className="mx-1.5">/</span>
        <Link to="/products" className="hover:text-brand">Shop</Link>
        {activeCategory && (
          <>
            <span className="mx-1.5">/</span>
            <span className="text-ink">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            {search ? `Results for "${search}"` : activeCategory?.name ?? "All products"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {data ? `${data.totalElements} product${data.totalElements === 1 ? "" : "s"}` : "Loading products..."}
            {minPriceParam && ` from ${formatZAR(minPriceParam)}`}
            {maxPriceParam && ` to ${formatZAR(maxPriceParam)}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden whitespace-nowrap text-xs font-semibold text-muted sm:block">Sort by</span>
          <Select value={sort} onChange={(event) => updateParam("sort", event.target.value)} className="w-44">
            <option value="featured">Featured</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="rating">Best rated</option>
            <option value="newest">Newest</option>
          </Select>
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[132px] rounded-md border border-line bg-white p-4">{filterPanel}</div>
        </aside>

        <div>
          <details className="mb-3 rounded-md border border-line bg-white lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-semibold">
              <SlidersHorizontal size={16} /> Filters
            </summary>
            <div className="border-t border-line p-4">{filterPanel}</div>
          </details>

          {isLoading ? (
            <Spinner />
          ) : data && data.content.length > 0 ? (
            <>
              <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 ${isFetching ? "opacity-60" : ""}`}>
                {data.content.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={data.totalPages}
                onChange={(next) => {
                  updateParam("page", String(next));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          ) : (
            <EmptyState
              title="No products found"
              message="Try a different search term, category or price range."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
