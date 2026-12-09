import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Boxes, LayoutDashboard, LogOut, Package, Percent, ShoppingBag, Store } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/coupons", label: "Coupons", icon: Percent },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-page lg:flex">
      <aside className="hidden w-60 shrink-0 flex-col bg-[#0b1f33] text-white lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <Link to="/admin" className="text-xl font-extrabold">
            Alex<span className="text-amber-300">Store</span>
            <span className="ml-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/70">
              Admin
            </span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded px-3 py-2 text-sm font-semibold transition ${
                  isActive ? "bg-brand text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link to="/" className="flex items-center gap-2.5 rounded px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white">
            <Store size={16} /> Back to store
          </Link>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 lg:px-6">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="text-base font-extrabold text-ink lg:hidden">
              Alex<span className="text-brand">Store</span> Admin
            </Link>
            <span className="hidden text-sm text-muted lg:block">
              Signed in as <strong className="text-ink">{user?.firstName} {user?.lastName}</strong>
            </span>
          </div>
          <Link to="/" className="text-xs font-bold text-brand hover:underline">View storefront</Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-b border-line bg-white px-3 lg:hidden">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold ${
                  isActive ? "border-brand text-brand" : "border-transparent text-muted"
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
