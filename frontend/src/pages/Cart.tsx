import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Trash2, Truck } from "lucide-react";
import { apiErrorMessage, cartApi } from "../api";
import { useToast } from "../components/Toast";
import { formatZAR } from "../lib/format";
import { Button, EmptyState, Spinner } from "../components/ui";
import { QuantityStepper } from "../components/QuantityStepper";

export function Cart() {
  const queryClient = useQueryClient();
  const toast = useToast();

  const { data: cart, isLoading } = useQuery({ queryKey: ["cart"], queryFn: cartApi.get });

  const updateQuantity = useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      cartApi.update(itemId, quantity),
    onSuccess: (updated) => queryClient.setQueryData(["cart"], updated),
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const removeItem = useMutation({
    mutationFn: (itemId: number) => cartApi.remove(itemId),
    onSuccess: (updated) => {
      queryClient.setQueryData(["cart"], updated);
      toast.success("Item removed from your cart.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const clearCart = useMutation({
    mutationFn: cartApi.clear,
    onSuccess: (updated) => {
      queryClient.setQueryData(["cart"], updated);
      toast.success("Cart cleared.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (isLoading) return <Spinner />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="Your cart is empty"
          message="Browse our daily deals and add something you love."
          action={
            <Link to="/products">
              <Button>Start shopping</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const progress = Math.min(100, Math.round((cart.subtotal / cart.freeDeliveryThreshold) * 100));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink">Shopping cart</h1>
      <p className="mt-1 text-sm text-muted">{cart.itemCount} item(s) in your cart</p>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <div className="rounded-md border border-line bg-white p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <Truck size={15} className="text-brand" />
                {cart.amountToFreeDelivery > 0
                  ? <>Add <strong className="text-deal">{formatZAR(cart.amountToFreeDelivery)}</strong> more for free delivery</>
                  : "You qualify for free delivery"}
              </span>
              <span className="text-muted">{formatZAR(cart.freeDeliveryThreshold)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded bg-gray-100">
              <div className="h-full rounded bg-success transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {cart.items.map((item) => (
            <div key={item.id} className="rounded-md border border-line bg-white p-4">
              <div className="flex gap-3">
                <Link to={`/products/${item.slug}`} className="shrink-0">
                  <img
                    src={item.imageUrl || "https://placehold.co/200x200/e6f1fb/0066cc?text=AlexStore"}
                    alt={item.name}
                    className="h-24 w-24 rounded border border-line object-cover sm:h-28 sm:w-28"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/products/${item.slug}`} className="line-clamp-2 text-sm font-bold text-ink hover:text-brand">
                      {item.name}
                    </Link>
                    <button
                      className="rounded p-1 text-muted transition hover:bg-red-50 hover:text-price"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem.mutate(item.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-muted">{formatZAR(item.unitPrice)} each</p>
                  {item.availableStock < 10 && (
                    <p className="mt-1 text-[11px] font-semibold text-deal">Only {item.availableStock} left in stock</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                      value={item.quantity}
                      max={Math.max(1, item.availableStock)}
                      disabled={updateQuantity.isPending}
                      onChange={(quantity) => updateQuantity.mutate({ itemId: item.id, quantity })}
                    />
                    <p className="text-base font-extrabold text-ink">{formatZAR(item.lineTotal)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between">
            <Link to="/products" className="text-sm font-semibold text-brand hover:underline">
              Continue shopping
            </Link>
            <button
              onClick={() => clearCart.mutate()}
              className="text-sm font-semibold text-price hover:underline"
            >
              Clear cart
            </button>
          </div>
        </div>

        <aside>
          <div className="sticky top-[132px] rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">Order summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal ({cart.itemCount} items)</dt>
                <dd className="font-semibold text-ink">{formatZAR(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Delivery</dt>
                <dd className={cart.deliveryFee === 0 ? "font-semibold text-success" : "font-semibold text-ink"}>
                  {cart.deliveryFee === 0 ? "FREE" : formatZAR(cart.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold text-ink">
                <dt>Total</dt>
                <dd>{formatZAR(cart.total)}</dd>
              </div>
              <p className="text-[11px] text-muted">Incl. 15% VAT ({formatZAR(cart.vatIncluded)})</p>
            </dl>
            <Link to="/checkout" className="mt-4 block">
              <Button size="lg" className="w-full">
                Checkout <ArrowRight size={16} />
              </Button>
            </Link>
            <p className="mt-2 text-center text-[11px] text-muted">
              Free delivery over R500 &middot; Secure simulated payment
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
