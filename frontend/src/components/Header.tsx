import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Heart, LogOut, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { cartApi, catalogApi, wishlistApi } from "../api";
import { useAuth } from "../context/AuthContext";

export function Header() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [term, setTerm] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: catalogApi.categories,
    staleTime: 10 * 60 * 1000,
  });

  const { data: cart } = useQuery({
    queryKey: ["cart"],
    queryFn: cartApi.get,
    enabled: isAuthenticated,
  });

  const { data: wishlist = [] } = useQuery({
    queryKey: ["wishlist"],
    queryFn: wishlistApi.list,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (location.pathname === "/products") {
      const params = new URLSearchParams(location.search);
      setTerm(params.get("search") ?? "");
    }
  }, [location.pathname, location.search]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (term.trim()) params.set("search", term.trim());
    navigate(`/products${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 shadow-sm">
      <div className="hidden bg-brand-dark text-white sm:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px]">
          <p>Free delivery on orders over R500 &middot; 2-5 business days nationwide</p>
          <div className="flex items-center gap-4">
            <Link to="/orders" className="hover:underline">Track order</Link>
            <Link to="/account" className="hover:underline">Help</Link>
          </div>
        </div>
      </div>

      <div className="bg-brand">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6">
          <button
            className="text-white sm:hidden"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="shrink-0 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Alex<span className="text-amber-300">Store</span>
            <span className="text-amber-300">.</span>
          </Link>

          <form onSubmit={submitSearch} className="hidden flex-1 md:block">
            <div className="flex h-11 overflow-hidden rounded bg-white">
              <div className="hidden items-center border-r border-line px-3 text-xs font-semibold text-muted lg:flex">
                All Categories
              </div>
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="Search for products, brands and more"
                className="min-w-0 flex-1 px-3 text-sm text-ink outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                className="flex w-14 items-center justify-center bg-brand-dark text-white transition hover:bg-[#003f7d]"
                aria-label="Search"
              >
                <Search size={20} />
              </button>
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 text-white sm:gap-4">
            {isAuthenticated ? (
              <details className="group relative hidden sm:block">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded px-2 py-1.5 text-xs font-semibold hover:bg-white/10">
                  <User size={18} />
                  <span className="max-w-[90px] truncate">Hi, {user?.firstName}</span>
                </summary>
                <div className="absolute right-0 top-full mt-1 w-44 overflow-hidden rounded border border-line bg-white py-1 text-ink shadow-lg">
                  <Link to="/account" className="block px-3 py-2 text-sm hover:bg-brand-light">My account</Link>
                  <Link to="/orders" className="block px-3 py-2 text-sm hover:bg-brand-light">My orders</Link>
                  <Link to="/wishlist" className="block px-3 py-2 text-sm hover:bg-brand-light">Wishlist</Link>
                  {isAdmin && (
                    <Link to="/admin" className="block px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-light">
                      Admin dashboard
                    </Link>
                  )}
                  <button
                    onClick={() => { logout(); navigate("/"); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-price hover:bg-red-50"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              </details>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded px-2 py-1.5 text-xs font-semibold hover:bg-white/10 sm:flex"
              >
                <User size={18} />
                <span>Sign in<br /><span className="font-normal text-white/80">Register</span></span>
              </Link>
            )}

            <Link to="/wishlist" className="relative flex flex-col items-center rounded px-2 py-1.5 hover:bg-white/10">
              <Heart size={20} />
              <span className="hidden text-[10px] sm:block">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-amber-300 px-1 text-[10px] font-bold text-brand-dark">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative flex flex-col items-center rounded px-2 py-1.5 hover:bg-white/10">
              <ShoppingCart size={20} />
              <span className="hidden text-[10px] sm:block">Cart</span>
              {cart && cart.itemCount > 0 && (
                <span className="absolute -right-0.5 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-amber-300 px-1 text-[10px] font-bold text-brand-dark">
                  {cart.itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        <form onSubmit={submitSearch} className="px-4 pb-3 md:hidden">
          <div className="flex h-10 overflow-hidden rounded bg-white">
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search AlexStore"
              className="min-w-0 flex-1 px-3 text-sm outline-none"
            />
            <button type="submit" className="flex w-12 items-center justify-center bg-brand-dark text-white" aria-label="Search">
              <Search size={18} />
            </button>
          </div>
        </form>
      </div>

      <nav className="hidden border-b border-line bg-white sm:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 text-xs font-semibold text-ink">
          <Link to="/products" className="whitespace-nowrap px-3 py-2.5 hover:text-brand">
            All Categories
          </Link>
          <Link to="/products?sort=featured" className="whitespace-nowrap px-3 py-2.5 font-bold text-deal">
            Daily Deals
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${category.slug}`}
              className="whitespace-nowrap px-3 py-2.5 hover:text-brand"
            >
              {category.name}
            </Link>
          ))}
          <Link to="/products?sort=newest" className="ml-auto whitespace-nowrap px-3 py-2.5 text-muted hover:text-brand">
            New arrivals
          </Link>
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-b border-line bg-white sm:hidden">
          <div className="grid gap-0.5 p-3 text-sm">
            <Link to="/products" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 font-semibold hover:bg-page">
              All Categories
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded px-3 py-2 hover:bg-page"
              >
                {category.name}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-page">My account</Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-page">My orders</Link>
                {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 font-semibold text-brand hover:bg-page">Admin</Link>}
                <button
                  onClick={() => { logout(); setMobileOpen(false); navigate("/"); }}
                  className="rounded px-3 py-2 text-left text-price hover:bg-page"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 font-semibold text-brand hover:bg-page">
                Sign in / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
