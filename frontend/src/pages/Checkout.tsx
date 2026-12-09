import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Landmark, Lock, ScanLine, Tag, Wallet } from "lucide-react";
import { addressApi, apiErrorMessage, cartApi, orderApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { formatZAR, provinceLabel } from "../lib/format";
import { Button, EmptyState, Field, Input, Spinner } from "../components/ui";
import { AddressForm } from "../components/AddressForm";
import type { AddressInput, CouponValidation, PaymentProvider } from "../types";

const providers: { value: PaymentProvider; label: string; description: string; icon: typeof CreditCard }[] = [
  { value: "CARD", label: "Credit / debit card", description: "Visa or Mastercard", icon: CreditCard },
  { value: "INSTANT_EFT", label: "Instant EFT", description: "Pay from your bank", icon: Landmark },
  { value: "SNAPSCAN", label: "SnapScan", description: "Scan and pay", icon: ScanLine },
  { value: "PAYFAST", label: "PayFast", description: "Secure wallet", icon: Wallet },
];

export function Checkout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<CouponValidation | null>(null);
  const [provider, setProvider] = useState<PaymentProvider>("CARD");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [failedOrder, setFailedOrder] = useState<string | null>(null);

  const { data: cart, isLoading: cartLoading } = useQuery({ queryKey: ["cart"], queryFn: cartApi.get });
  const { data: addresses = [] } = useQuery({ queryKey: ["addresses"], queryFn: addressApi.list });

  useEffect(() => {
    if (addresses.length > 0 && selectedAddress === null) {
      setSelectedAddress((addresses.find((address) => address.defaultAddress) ?? addresses[0]).id);
    }
  }, [addresses, selectedAddress]);

  const createAddress = useMutation({
    mutationFn: (payload: AddressInput) => addressApi.create(payload),
    onSuccess: (address) => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setSelectedAddress(address.id);
      setShowAddressForm(false);
      toast.success("Delivery address saved.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const validateCoupon = useMutation({
    mutationFn: () => orderApi.validateCoupon(couponCode),
    onSuccess: (result) => {
      setCoupon(result);
      if (result.valid) toast.success(`Coupon applied: ${formatZAR(result.discount)} off.`);
      else toast.error(result.message);
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const placeOrder = useMutation({
    mutationFn: async (simulateFailure: boolean) => {
      if (!selectedAddress) throw new Error("Select a delivery address first.");
      const checkout = await orderApi.checkout({
        addressId: selectedAddress,
        couponCode: coupon?.valid ? coupon.code : undefined,
        provider,
      });
      return orderApi.pay(checkout.order.orderNumber, !simulateFailure);
    },
    onSuccess: (pay) => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      if (pay.success) {
        toast.success("Payment successful. Your order is confirmed!");
        navigate(`/orders/${pay.order.orderNumber}`, { state: { justPaid: true } });
      } else {
        setPaymentError(pay.message);
        setFailedOrder(pay.order.orderNumber);
        toast.error("Payment was declined (simulated).");
        queryClient.invalidateQueries({ queryKey: ["cart"] });
      }
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (cartLoading) return <Spinner />;
  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="Nothing to check out"
          message="Add a few products to your cart first."
          action={<Link to="/products"><Button>Shop products</Button></Link>}
        />
      </div>
    );
  }

  const discount = coupon?.valid ? coupon.discount : 0;
  const net = Math.max(0, cart.subtotal - discount);
  const delivery = net >= cart.freeDeliveryThreshold ? 0 : cart.deliveryFee || 65;
  const total = net + delivery;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink">Checkout</h1>
      <p className="mt-1 text-sm text-muted">Secure checkout &middot; all prices include 15% VAT</p>

      {paymentError && (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-price">
          <p className="font-bold">Payment declined (simulated)</p>
          <p className="mt-1">{paymentError}</p>
          {failedOrder && (
            <Link to={`/orders/${failedOrder}`} className="mt-2 inline-block font-semibold text-brand hover:underline">
              View order {failedOrder} and try again
            </Link>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <section className="rounded-md border border-line bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-ink">1. Delivery address</h2>
              <button
                type="button"
                className="text-xs font-bold text-brand hover:underline"
                onClick={() => setShowAddressForm((open) => !open)}
              >
                {showAddressForm ? "Cancel" : "+ Add new address"}
              </button>
            </div>

            {showAddressForm ? (
              <div className="mt-4 border-t border-line pt-4">
                <AddressForm
                  submitting={createAddress.isPending}
                  onSubmit={(payload) => createAddress.mutate(payload)}
                  onCancel={() => setShowAddressForm(false)}
                />
              </div>
            ) : addresses.length === 0 ? (
              <div className="mt-3 rounded border border-dashed border-line p-4 text-sm text-muted">
                No delivery addresses yet. Add one to continue.
              </div>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`cursor-pointer rounded border p-3 text-sm transition ${
                      selectedAddress === address.id
                        ? "border-brand bg-brand-light/60"
                        : "border-line hover:border-brand/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="address"
                      className="sr-only"
                      checked={selectedAddress === address.id}
                      onChange={() => setSelectedAddress(address.id)}
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wide text-brand-dark">{address.label}</span>
                      {address.defaultAddress && <span className="text-[10px] font-semibold text-success">DEFAULT</span>}
                    </div>
                    <p className="mt-1 font-semibold text-ink">{address.line1}</p>
                    {address.line2 && <p className="text-xs text-muted">{address.line2}</p>}
                    <p className="text-xs text-muted">
                      {address.city}, {provinceLabel(address.province)} {address.postalCode}
                    </p>
                  </label>
                ))}
              </div>
            )}
            <p className="mt-3 text-[11px] text-muted">
              Delivering as <strong>{user?.firstName} {user?.lastName}</strong>
            </p>
          </section>

          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">2. Payment method</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {providers.map(({ value, label, description, icon: Icon }) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center gap-3 rounded border p-3 transition ${
                    provider === value ? "border-brand bg-brand-light/60" : "border-line hover:border-brand/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="provider"
                    className="sr-only"
                    checked={provider === value}
                    onChange={() => setProvider(value)}
                  />
                  <Icon size={20} className="text-brand" />
                  <span>
                    <span className="block text-sm font-bold text-ink">{label}</span>
                    <span className="block text-[11px] text-muted">{description}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 rounded bg-page px-3 py-2 text-[11px] text-muted">
              <Lock size={11} className="mr-1 inline" />
              This is a portfolio demo. Payment is simulated and no real money is charged.
            </p>
          </section>

          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">3. Coupon</h2>
            <div className="mt-3 flex gap-2">
              <Input
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
                placeholder="e.g. WELCOME10"
                maxLength={40}
              />
              <Button variant="secondary" onClick={() => validateCoupon.mutate()} disabled={!couponCode.trim() || validateCoupon.isPending}>
                <Tag size={14} /> Apply
              </Button>
            </div>
            {coupon && (
              <p className={`mt-2 text-xs font-semibold ${coupon.valid ? "text-success" : "text-price"}`}>
                {coupon.valid
                  ? `${coupon.code} applied: ${formatZAR(coupon.discount)} off your order.`
                  : coupon.message}
              </p>
            )}
            {!coupon && (
              <p className="mt-2 text-[11px] text-muted">
                Try <strong>WELCOME10</strong> for 10% off orders over R500.
              </p>
            )}
          </section>

          <section className="rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">4. Review your items</h2>
            <div className="mt-3 divide-y divide-line">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-2">
                  <img
                    src={item.imageUrl || "https://placehold.co/100x100/e6f1fb/0066cc?text=AS"}
                    alt={item.name}
                    className="h-12 w-12 rounded border border-line object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">Qty {item.quantity} &middot; {formatZAR(item.unitPrice)} each</p>
                  </div>
                  <p className="text-sm font-bold">{formatZAR(item.lineTotal)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside>
          <div className="sticky top-[132px] rounded-md border border-line bg-white p-4">
            <h2 className="text-base font-extrabold text-ink">Order summary</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-ink">{formatZAR(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Coupon</dt>
                <dd className={discount > 0 ? "font-semibold text-success" : "text-muted"}>
                  {discount > 0 ? `- ${formatZAR(discount)}` : "-"}
                </dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Delivery</dt>
                <dd className={delivery === 0 ? "font-semibold text-success" : "font-semibold text-ink"}>
                  {delivery === 0 ? "FREE" : formatZAR(delivery)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-lg font-extrabold text-ink">
                <dt>Total</dt>
                <dd>{formatZAR(total)}</dd>
              </div>
              <p className="text-[11px] text-muted">Incl. 15% VAT</p>
            </dl>

            <Button
              size="lg"
              className="mt-4 w-full"
              disabled={placeOrder.isPending || !selectedAddress || showAddressForm}
              onClick={() => placeOrder.mutate(false)}
            >
              <Lock size={16} />
              {placeOrder.isPending ? "Processing..." : `Pay ${formatZAR(total)}`}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="mt-2 w-full"
              disabled={placeOrder.isPending || !selectedAddress || showAddressForm}
              onClick={() => placeOrder.mutate(true)}
            >
              Simulate declined payment
            </Button>
            <p className="mt-2 text-center text-[11px] text-muted">
              By paying you agree to the AlexStore terms.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
