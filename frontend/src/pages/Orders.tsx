import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Package } from "lucide-react";
import { orderApi } from "../api";
import { formatDate, formatZAR } from "../lib/format";
import { Button, EmptyState, Spinner } from "../components/ui";
import { OrderStatusBadge } from "../components/OrderStatusBadge";

export function Orders() {
  const { data: orders = [], isLoading } = useQuery({ queryKey: ["orders"], queryFn: orderApi.list });

  if (isLoading) return <Spinner />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink">My orders</h1>
      <p className="mt-1 text-sm text-muted">Track, pay for or review your AlexStore purchases.</p>

      {orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No orders yet"
            message="When you place an order it will appear here."
            action={<Link to="/products"><Button>Start shopping</Button></Link>}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.orderNumber}`}
              className="block rounded-md border border-line bg-white p-4 transition hover:border-brand/50 hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Package size={18} className="text-brand" />
                  <span className="text-sm font-extrabold text-ink">{order.orderNumber}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <span className="text-xs text-muted">Placed {formatDate(order.placedAt)}</span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={order.previewImage || "https://placehold.co/100x100/e6f1fb/0066cc?text=AS"}
                  alt={order.previewName ?? "Order item"}
                  className="h-14 w-14 rounded border border-line object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-semibold text-ink">{order.previewName}</p>
                  <p className="text-xs text-muted">{order.itemCount} item(s)</p>
                </div>
                <p className="text-base font-extrabold text-ink">{formatZAR(order.total)}</p>
                <ChevronRight size={18} className="text-muted" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
