import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowUpRight, Boxes, ShoppingBag, TrendingUp, Users } from "lucide-react";
import { adminApi } from "../../api";
import { formatDateTime, formatZAR } from "../../lib/format";
import { Spinner } from "../../components/ui";
import { OrderStatusBadge } from "../../components/OrderStatusBadge";

export function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["admin", "dashboard"], queryFn: adminApi.dashboard });

  if (isLoading || !data) return <Spinner />;

  const cards = [
    { label: "Revenue", value: formatZAR(data.revenue), icon: TrendingUp, tint: "bg-emerald-50 text-success" },
    { label: "Orders", value: String(data.orders), icon: ShoppingBag, tint: "bg-blue-50 text-brand" },
    { label: "Awaiting payment", value: String(data.pendingOrders), icon: AlertTriangle, tint: "bg-amber-50 text-amber-700" },
    { label: "Low stock items", value: String(data.lowStock), icon: Boxes, tint: "bg-orange-50 text-deal" },
    { label: "Active products", value: String(data.products), icon: Boxes, tint: "bg-violet-50 text-violet-700" },
    { label: "Customers", value: String(data.customers), icon: Users, tint: "bg-slate-100 text-slate-700" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Dashboard</h1>
        <p className="text-sm text-muted">A quick view of how AlexStore is trading.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <div key={label} className="rounded-md border border-line bg-white p-4">
            <div className={`inline-flex rounded p-2 ${tint}`}>
              <Icon size={18} />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-ink">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-md border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-base font-extrabold text-ink">Recent orders</h2>
          <Link to="/admin/orders" className="flex items-center gap-1 text-xs font-bold text-brand hover:underline">
            View all <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-page text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2">Order</th>
                <th className="px-4 py-2">Placed</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-page/60">
                  <td className="px-4 py-2 font-semibold text-ink">{order.orderNumber}</td>
                  <td className="px-4 py-2 text-xs text-muted">{formatDateTime(order.placedAt)}</td>
                  <td className="px-4 py-2"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-4 py-2 text-right font-bold">{formatZAR(order.total)}</td>
                </tr>
              ))}
              {data.recentOrders.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted">No orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
