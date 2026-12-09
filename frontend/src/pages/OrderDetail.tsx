import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CreditCard, MapPin, PackageCheck, Truck, X } from "lucide-react";
import { apiErrorMessage, orderApi } from "../api";
import { useToast } from "../components/Toast";
import { formatDateTime, formatZAR, provinceLabel } from "../lib/format";
import { Badge, Button, EmptyState, Spinner } from "../components/ui";
import { OrderStatusBadge } from "../components/OrderStatusBadge";
import type { OrderStatus } from "../types";

const timeline: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "PENDING_PAYMENT", label: "Order placed", icon: Check },
  { status: "PAID", label: "Payment received", icon: CreditCard },
  { status: "PROCESSING", label: "Packing", icon: PackageCheck },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: MapPin },
];

export function OrderDetail() {
  const { orderNumber = "" } = useParams();
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderNumber],
    queryFn: () => orderApi.get(orderNumber),
    enabled: !!orderNumber,
  });

  const pay = useMutation({
    mutationFn: (success: boolean) => orderApi.pay(orderNumber, success),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["order", orderNumber] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      if (result.success) {
        toast.success("Payment successful. Your order is confirmed!");
      } else {
        toast.error(result.message);
      }
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const cancel = useMutation({
    mutationFn: () => orderApi.cancel(orderNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderNumber] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order cancelled.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (isLoading) return <Spinner />;
  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState title="Order not found" action={<Link to="/orders"><Button>Back to orders</Button></Link>} />
      </div>
    );
  }

  const currentIndex = timeline.findIndex((step) => step.status === order.status);
  const cancelled = order.status === "CANCELLED" || order.status === "REFUNDED";
  const canCancel = ["PENDING_PAYMENT", "PAID", "PROCESSING"].includes(order.status);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-muted">
            <Link to="/orders" className="hover:text-brand">My orders</Link> / {order.orderNumber}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">Order {order.orderNumber}</h1>
          <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.placedAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {cancelled ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-price">
          <p className="font-bold">This order was {order.status.toLowerCase()}.</p>
          <p className="mt-1">Any successful payment has been refunded in this demo.</p>
        </div>
      ) : (
        <div className="mt-5 rounded-md border border-line bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-5">
            {timeline.map((step, index) => {
              const done = currentIndex >= index && currentIndex !== -1;
              const Icon = step.icon;
              return (
                <div key={step.status} className="flex items-center gap-2 sm:flex-col sm:text-center">
                  <div
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 ${
                      done ? "border-success bg-success text-white" : "border-line bg-white text-muted"
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className={`text-xs font-bold ${done ? "text-ink" : "text-muted"}`}>{step.label}</p>
                    {step.status === "SHIPPED" && order.shipments[0] && (
                      <p className="text-[10px] text-muted">{order.shipments[0].carrier}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {order.status === "PENDING_PAYMENT" && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-200 bg-amber-50 p-4">
          <div>
            <p className="text-sm font-bold text-amber-800">This order is awaiting payment.</p>
            <p className="text-xs text-amber-700">Complete payment to confirm your order.</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => pay.mutate(true)} disabled={pay.isPending}>
              {pay.isPending ? "Processing..." : `Pay ${formatZAR(order.total)}`}
            </Button>
            <Button variant="secondary" onClick={() => pay.mutate(false)} disabled={pay.isPending}>
              Simulate decline
            </Button>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-md border border-line bg-white">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-base font-extrabold text-ink">Items ({order.items.length})</h2>
            </div>
            <div className="divide-y divide-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-4">
                  <img
                    src={item.imageUrl || "https://placehold.co/120x120/e6f1fb/0066cc?text=AS"}
                    alt={item.productName}
                    className="h-16 w-16 rounded border border-line object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-ink">{item.productName}</p>
                    <p className="text-xs text-muted">Qty {item.quantity} &middot; {formatZAR(item.unitPrice)} each</p>
                  </div>
                  <p className="text-sm font-extrabold text-ink">{formatZAR(item.lineTotal)}</p>
                </div>
              ))}
            </div>
          </section>

          {order.shipments.length > 0 && (
            <section className="rounded-md border border-line bg-white p-4">
              <h2 className="text-base font-extrabold text-ink">Shipments</h2>
              <div className="mt-2 space-y-2">
                {order.shipments.map((shipment) => (
                  <div key={shipment.id} className="rounded border border-line p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{shipment.carrier}</p>
                      <Badge tone={shipment.status === "DELIVERED" ? "green" : "blue"}>
                        {shipment.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">Tracking: {shipment.trackingNumber}</p>
                    {shipment.deliveredAt && (
                      <p className="text-xs text-success">Delivered {formatDateTime(shipment.deliveredAt)}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">Payment history</h2>
            <div className="mt-2 space-y-2">
              {order.payments.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between rounded border border-line p-3 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{payment.provider.replace("_", " ")}</p>
                    <p className="text-[11px] text-muted">
                      {payment.transactionId ?? "Awaiting payment"} &middot; {formatDateTime(payment.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatZAR(payment.amount)}</p>
                    <Badge
                      tone={
                        payment.status === "SUCCEEDED" ? "green" : payment.status === "FAILED" ? "red" : "orange"
                      }
                    >
                      {payment.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">Order summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-muted"><dt>Subtotal</dt><dd className="font-semibold text-ink">{formatZAR(order.subtotal)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-muted"><dt>Discount</dt><dd className="font-semibold text-success">- {formatZAR(order.discount)}</dd></div>
              )}
              <div className="flex justify-between text-muted"><dt>Delivery</dt><dd className={order.deliveryFee === 0 ? "font-semibold text-success" : "font-semibold text-ink"}>{order.deliveryFee === 0 ? "FREE" : formatZAR(order.deliveryFee)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold text-ink"><dt>Total</dt><dd>{formatZAR(order.total)}</dd></div>
              <p className="text-[11px] text-muted">Incl. 15% VAT ({formatZAR(order.vatIncluded)})</p>
            </dl>
          </section>

          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">Delivery address</h2>
            <div className="mt-2 text-sm">
              <p className="font-semibold">{order.shipping.name}</p>
              {order.shipping.phone && <p className="text-xs text-muted">{order.shipping.phone}</p>}
              <p className="mt-2">{order.shipping.line1}</p>
              {order.shipping.line2 && <p>{order.shipping.line2}</p>}
              <p>{order.shipping.city}, {provinceLabel(order.shipping.province)} {order.shipping.postalCode}</p>
            </div>
          </section>

          {canCancel && (
            <Button
              variant="danger"
              className="w-full"
              disabled={cancel.isPending}
              onClick={() => {
                if (window.confirm("Cancel this order? Stock will be returned.")) cancel.mutate();
              }}
            >
              <X size={14} /> {cancel.isPending ? "Cancelling..." : "Cancel order"}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
