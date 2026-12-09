import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronUp, PackageCheck, Truck, XCircle } from "lucide-react";
import { adminApi, apiErrorMessage } from "../../api";
import { useToast } from "../../components/Toast";
import { formatDateTime, formatZAR, provinceLabel } from "../../lib/format";
import { Badge, Button, Field, Input, Select, Spinner } from "../../components/ui";
import { OrderStatusBadge } from "../../components/OrderStatusBadge";
import type { OrderSummary } from "../../types";

export function AdminOrders() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: adminApi.orders,
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Orders</h1>
        <p className="text-sm text-muted">{orders.length} order(s). Expand a row to see items and fulfil it.</p>
      </div>

      <div className="overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-page text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-2">Order</th>
              <th className="px-4 py-2">Placed</th>
              <th className="px-4 py-2">Items</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2 text-right">Total</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <AdminOrderRow key={order.id} order={order} />
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminOrderRow({ order }: { order: OrderSummary }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [expanded, setExpanded] = useState(false);
  const [shipping, setShipping] = useState(false);
  const [carrier, setCarrier] = useState("The Courier Guy");
  const [tracking, setTracking] = useState("");

  const { data: detail } = useQuery({
    queryKey: ["admin", "order", order.orderNumber],
    queryFn: () => adminApi.order(order.orderNumber),
    enabled: expanded,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "order", order.orderNumber] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
  };

  const updateStatus = useMutation({
    mutationFn: (status: string) => adminApi.updateOrderStatus(order.orderNumber, status),
    onSuccess: () => {
      refresh();
      toast.success("Order updated.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const createShipment = useMutation({
    mutationFn: () => adminApi.createShipment(order.orderNumber, { carrier, trackingNumber: tracking }),
    onSuccess: () => {
      refresh();
      setShipping(false);
      setTracking("");
      toast.success("Shipment created and order marked as shipped.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  return (
    <>
      <tr className="hover:bg-page/40">
        <td className="px-4 py-2 font-semibold text-ink">{order.orderNumber}</td>
        <td className="px-4 py-2 text-xs text-muted">{formatDateTime(order.placedAt)}</td>
        <td className="px-4 py-2 text-xs text-muted">{order.itemCount}</td>
        <td className="px-4 py-2"><OrderStatusBadge status={order.status} /></td>
        <td className="px-4 py-2 text-right font-bold">{formatZAR(order.total)}</td>
        <td className="px-4 py-2 text-right">
          <Button size="sm" variant="secondary" onClick={() => setExpanded((open) => !open)}>
            {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </Button>
        </td>
      </tr>

      <tr>
        <td colSpan={6} className="border-b border-line bg-page/40 p-0">
          {expanded && (
            <div className="p-4">
              {!detail ? (
                <Spinner className="py-6" />
              ) : (
                <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
                  <div className="space-y-3">
                    <div className="rounded border border-line bg-white p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">Items</p>
                      <div className="mt-2 divide-y divide-line">
                        {detail.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-2 py-2 text-sm">
                            <img src={item.imageUrl || "https://placehold.co/60x60/e6f1fb/0066cc?text=AS"} alt="" className="h-9 w-9 rounded border border-line object-cover" />
                            <span className="min-w-0 flex-1 truncate font-semibold">{item.productName}</span>
                            <span className="text-xs text-muted">× {item.quantity}</span>
                            <span className="font-bold">{formatZAR(item.lineTotal)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded border border-line bg-white p-3 text-xs">
                      <p className="font-bold uppercase tracking-wide text-muted">Delivery</p>
                      <p className="mt-1 font-semibold text-ink">{detail.shipping.name}</p>
                      <p>{detail.shipping.line1}{detail.shipping.line2 ? `, ${detail.shipping.line2}` : ""}</p>
                      <p>{detail.shipping.city}, {provinceLabel(detail.shipping.province)} {detail.shipping.postalCode}</p>
                      {detail.shipping.phone && <p>{detail.shipping.phone}</p>}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded border border-line bg-white p-3 text-xs">
                      <p className="font-bold uppercase tracking-wide text-muted">Totals</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between"><span>Subtotal</span><span>{formatZAR(detail.subtotal)}</span></div>
                        {detail.discount > 0 && <div className="flex justify-between text-success"><span>Discount</span><span>- {formatZAR(detail.discount)}</span></div>}
                        <div className="flex justify-between"><span>Delivery</span><span>{detail.deliveryFee === 0 ? "FREE" : formatZAR(detail.deliveryFee)}</span></div>
                        <div className="flex justify-between border-t border-line pt-1 font-extrabold"><span>Total</span><span>{formatZAR(detail.total)}</span></div>
                      </div>
                    </div>

                    <div className="rounded border border-line bg-white p-3 text-xs">
                      <p className="font-bold uppercase tracking-wide text-muted">Payments &amp; shipments</p>
                      {detail.payments.map((payment) => (
                        <div key={payment.id} className="mt-1 flex items-center justify-between">
                          <span>{payment.provider.replace("_", " ")}</span>
                          <Badge tone={payment.status === "SUCCEEDED" ? "green" : payment.status === "FAILED" ? "red" : "orange"}>
                            {payment.status}
                          </Badge>
                        </div>
                      ))}
                      {detail.shipments.map((shipment) => (
                        <div key={shipment.id} className="mt-2 border-t border-line pt-2">
                          <p className="font-semibold text-ink">{shipment.carrier} &middot; {shipment.trackingNumber}</p>
                          <p className="text-muted">{shipment.status.replace("_", " ")}</p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {order.status === "PAID" && (
                        <Button size="sm" onClick={() => updateStatus.mutate("PROCESSING")} disabled={updateStatus.isPending}>
                          <PackageCheck size={14} /> Start processing
                        </Button>
                      )}
                      {(order.status === "PAID" || order.status === "PROCESSING") && (
                        <Button size="sm" variant="secondary" onClick={() => setShipping((open) => !open)}>
                          <Truck size={14} /> Ship order
                        </Button>
                      )}
                      {order.status === "SHIPPED" && (
                        <Button size="sm" onClick={() => updateStatus.mutate("DELIVERED")} disabled={updateStatus.isPending}>
                          <PackageCheck size={14} /> Mark delivered
                        </Button>
                      )}
                      {["PENDING_PAYMENT", "PAID", "PROCESSING"].includes(order.status) && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            if (window.confirm("Cancel this order? Stock will be restored.")) updateStatus.mutate("CANCELLED");
                          }}
                          disabled={updateStatus.isPending}
                        >
                          <XCircle size={14} /> Cancel
                        </Button>
                      )}
                    </div>

                    {shipping && (
                      <form
                        className="space-y-2 rounded border border-line bg-white p-3"
                        onSubmit={(event) => {
                          event.preventDefault();
                          createShipment.mutate();
                        }}
                      >
                        <Field label="Carrier">
                          <Select value={carrier} onChange={(event) => setCarrier(event.target.value)}>
                            <option>The Courier Guy</option>
                            <option>PostNet</option>
                            <option>Pargo</option>
                            <option>Dawn Wing</option>
                          </Select>
                        </Field>
                        <Field label="Tracking number">
                          <Input value={tracking} onChange={(event) => setTracking(event.target.value)} required maxLength={80} />
                        </Field>
                        <Button type="submit" size="sm" disabled={createShipment.isPending || !tracking.trim()}>
                          {createShipment.isPending ? "Creating..." : "Create shipment"}
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </td>
      </tr>
    </>
  );
}
