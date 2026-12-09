import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BadgePercent, ChevronRight, Flame, Truck } from "lucide-react";
import { catalogApi } from "../api";
import { ProductCard } from "../components/ProductCard";
import { Spinner } from "../components/ui";
import { formatZAR } from "../lib/format";

export function Home() {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: catalogApi.categories,
  });

  const { data: featured, isLoading } = useQuery({
    queryKey: ["products", "featured", 48],
    queryFn: () => catalogApi.products({ sort: "featured", size: 48 }),
  });

  const { data: recommended } = useQuery({
    queryKey: ["products", "recommended", 8],
    queryFn: () => catalogApi.products({ sort: "rating", size: 8 }),
  });

  const products = featured?.content ?? [];
  const discounted = products.filter((product) => product.discountPercent);
  const dealProducts = (
    discounted.length >= 4 ? discounted : [...discounted, ...products.filter((product) => !product.discountPercent)]
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4">
      <section className="overflow-hidden rounded-lg bg-gradient-to-r from-brand-dark via-brand to-[#2f8fe8] text-white">
        <div className="grid items-center gap-6 px-6 py-10 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:py-14">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Truck size={14} /> Free delivery over R500
            </p>
            <h1 className="max-w-xl text-3xl font-extrabold leading-tight sm:text-5xl">
              Everything you need, delivered.
            </h1>
            <p className="mt-3 max-w-lg text-sm text-white/85 sm:text-base">
              Shop electronics, home, fashion and groceries at prices that make sense. Proudly
              delivering across South Africa in 2-5 business days.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex h-11 items-center gap-2 rounded bg-white px-5 text-sm font-bold text-brand-dark transition hover:bg-amber-300"
              >
                Shop all deals <ArrowRight size={16} />
              </Link>
              <Link
                to="/products?sort=newest"
                className="inline-flex h-11 items-center gap-2 rounded border border-white/40 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                New arrivals
              </Link>
            </div>
          </div>
          <div className="hidden justify-end lg:flex">
            <div className="w-64 rotate-2 rounded-xl bg-white p-4 text-ink shadow-2xl">
              <span className="inline-flex items-center gap-1 rounded bg-price px-2 py-0.5 text-[11px] font-bold text-white">
                <BadgePercent size={12} /> DEAL OF THE DAY
              </span>
              <img
                src="https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=500&h=500&q=80"
                alt="55 inch 4K Smart TV"
                className="mt-3 aspect-square w-full rounded object-cover"
              />
              <p className="mt-3 text-sm font-bold">55" 4K Smart TV</p>
              <p className="text-xs text-muted line-through">{formatZAR(10999)}</p>
              <p className="text-2xl font-extrabold text-price">{formatZAR(8999)}</p>
              <p className="mt-1 text-[11px] font-semibold text-success">In stock &middot; free delivery</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <Flame className="text-deal" size={20} />
            <h2 className="text-lg font-extrabold text-ink">Today's deals</h2>
            <span className="rounded bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-deal">
              Ends in <DealCountdown />
            </span>
          </div>
          <Link to="/products?sort=featured" className="flex items-center gap-1 text-xs font-bold text-brand hover:underline">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="p-4">
          {isLoading ? (
            <Spinner />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4">
              {dealProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-ink">Shop by category</h2>
          <Link to="/products" className="text-xs font-bold text-brand hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.slug}`}
              className="group overflow-hidden rounded-md border border-line bg-white text-center transition hover:border-brand/50 hover:shadow-sm"
            >
              <img
                src={category.imageUrl || "https://placehold.co/400x300/e6f1fb/0066cc?text=AlexStore"}
                alt={category.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="px-2 py-2">
                <p className="line-clamp-1 text-xs font-bold text-ink group-hover:text-brand">{category.name}</p>
                <p className="text-[10px] text-muted">{category.productCount} products</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-ink">Recommended for you</h2>
          <Link to="/products" className="flex items-center gap-1 text-xs font-bold text-brand hover:underline">
            Shop all <ChevronRight size={14} />
          </Link>
        </div>
        {isLoading ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(recommended?.content ?? products).slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8 grid gap-3 rounded-lg border border-line bg-white p-5 sm:grid-cols-3">
        {[
          { title: "Free delivery over R500", text: "Spend R500 or more and delivery is on us, anywhere in SA." },
          { title: "Shop with confidence", text: "Secure checkout with card, Instant EFT, SnapScan and PayFast." },
          { title: "Easy returns", text: "Not happy? Log a return within 30 days from your account." },
        ].map((item) => (
          <div key={item.title} className="rounded border border-line p-4">
            <p className="text-sm font-bold text-ink">{item.title}</p>
            <p className="mt-1 text-xs text-muted">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function DealCountdown() {
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      const hours = String(Math.floor(diff / 3_600_000)).padStart(2, "0");
      const minutes = String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, "0");
      const seconds = String(Math.floor((diff % 60_000) / 1000)).padStart(2, "0");
      setRemaining(`${hours}:${minutes}:${seconds}`);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="tabular-nums">{remaining}</span>;
}
