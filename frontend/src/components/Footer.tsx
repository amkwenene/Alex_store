import { Link } from "react-router-dom";
import { CreditCard, RefreshCcw, ShieldCheck, Truck } from "lucide-react";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "Daily Deals", to: "/products?sort=featured" },
      { label: "New Arrivals", to: "/products?sort=newest" },
      { label: "Electronics", to: "/products?category=electronics" },
      { label: "Home & Kitchen", to: "/products?category=home-kitchen" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track my order", to: "/orders" },
      { label: "Delivery & collection", to: "/account" },
      { label: "Returns policy", to: "/account" },
      { label: "Contact us", to: "/account" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About AlexStore", to: "/" },
      { label: "Careers", to: "/" },
      { label: "Sell on AlexStore", to: "/" },
      { label: "Terms & conditions", to: "/" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-12 bg-[#0b1f33] text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, title: "Free delivery over R500", text: "2-5 business days nationwide" },
            { icon: RefreshCcw, title: "30-day returns", text: "Change your mind? No stress." },
            { icon: ShieldCheck, title: "Secure checkout", text: "Card, Instant EFT & SnapScan" },
            { icon: CreditCard, title: "VAT included", text: "All prices include 15% VAT" },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-amber-300" />
              <div>
                <p className="text-sm font-bold">{title}</p>
                <p className="text-xs text-white/60">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="text-2xl font-extrabold">
            Alex<span className="text-amber-300">Store</span><span className="text-amber-300">.</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-white/60">
            Everything you need, delivered anywhere in South Africa. Proudly built for local
            shoppers.
          </p>
          <p className="mt-4 text-xs text-white/40">Cape Town &middot; Johannesburg &middot; Durban</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">{column.title}</h4>
            <ul className="space-y-2 text-sm text-white/60">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="hover:text-white">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/50 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} AlexStore. All rights reserved. All prices in ZAR.</p>
          <div className="flex items-center gap-2">
            {["VISA", "Mastercard", "Instant EFT", "SnapScan", "PayFast"].map((method) => (
              <span key={method} className="rounded border border-white/20 bg-white/5 px-2 py-1 font-semibold text-white/70">
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
