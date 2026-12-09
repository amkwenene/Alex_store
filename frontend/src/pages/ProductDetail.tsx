import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  ChevronRight,
  Heart,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { apiErrorMessage, cartApi, catalogApi, wishlistApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { formatDate, formatZAR } from "../lib/format";
import { RatingStars } from "../components/RatingStars";
import { ProductCard } from "../components/ProductCard";
import { Badge, Button, EmptyState, Field, Input, Spinner, Textarea } from "../components/ui";
import { QuantityStepper } from "../components/QuantityStepper";

export function ProductDetail() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [postalCode, setPostalCode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState<string | null>(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => catalogApi.product(slug),
    enabled: !!slug,
  });

  const { data: reviewSummary } = useQuery({
    queryKey: ["reviews", product?.id, reviewPage],
    queryFn: () => catalogApi.reviews(product!.id, reviewPage, 5),
    enabled: !!product,
  });

  const { data: suggestions } = useQuery({
    queryKey: ["products", "suggestions", product?.categorySlug],
    queryFn: () =>
      catalogApi.products({ category: product?.categorySlug, size: 4, sort: "rating" }),
    enabled: !!product,
  });

  const requireLogin = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return false;
    }
    return true;
  };

  const addToCart = useMutation({
    mutationFn: () => cartApi.add(product!.id, quantity),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart"], cart);
      toast.success(`${quantity} × ${product!.name} added to your cart.`);
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const buyNow = useMutation({
    mutationFn: () => cartApi.add(product!.id, quantity),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart"], cart);
      navigate("/cart");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const addToWishlist = useMutation({
    mutationFn: () => wishlistApi.add(product!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Saved to your wishlist.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const submitReview = useMutation({
    mutationFn: () =>
      catalogApi.createReview(product!.id, {
        rating,
        title: reviewTitle || undefined,
        body: reviewBody || undefined,
      }),
    onSuccess: () => {
      toast.success("Thanks for reviewing this product.");
      setReviewTitle("");
      setReviewBody("");
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ["reviews", product!.id] });
      queryClient.invalidateQueries({ queryKey: ["product", slug] });
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (isLoading) return <Spinner />;
  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="Product not found"
          message="The product you are looking for may have been removed."
          action={<Link to="/products" className="text-sm font-bold text-brand">Back to shop</Link>}
        />
      </div>
    );
  }

  const deliveryFrom = addBusinessDays(new Date(), 2);
  const deliveryTo = addBusinessDays(new Date(), 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-5">
      <nav className="mb-3 flex flex-wrap items-center gap-1 text-xs text-muted">
        <Link to="/" className="hover:text-brand">Home</Link>
        <ChevronRight size={12} />
        <Link to={`/products?category=${product.categorySlug}`} className="hover:text-brand">
          {product.categoryName}
        </Link>
        <ChevronRight size={12} />
        <span className="line-clamp-1 text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-6 rounded-lg border border-line bg-white p-4 lg:grid-cols-[1.05fr_1fr] lg:p-6">
        <div>
          <div className="relative overflow-hidden rounded-md border border-line bg-white">
            <img
              src={product.imageUrl || "https://placehold.co/700x700/e6f1fb/0066cc?text=AlexStore"}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
            {product.discountPercent ? (
              <span className="absolute left-3 top-3 rounded bg-price px-2 py-1 text-xs font-extrabold text-white">
                -{product.discountPercent}% OFF
              </span>
            ) : null}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] text-muted">
            <div className="rounded border border-line p-2"><Truck className="mx-auto mb-1 h-4 w-4 text-brand" />Free over R500</div>
            <div className="rounded border border-line p-2"><RotateCcw className="mx-auto mb-1 h-4 w-4 text-brand" />30-day returns</div>
            <div className="rounded border border-line p-2"><ShieldCheck className="mx-auto mb-1 h-4 w-4 text-brand" />Secure payment</div>
          </div>
        </div>

        <div>
          {product.brand && (
            <p className="text-xs font-bold uppercase tracking-wider text-muted">{product.brand}</p>
          )}
          <h1 className="mt-1 text-2xl font-extrabold leading-snug text-ink sm:text-3xl">{product.name}</h1>
          <a href="#reviews" className="mt-2 inline-flex">
            {product.ratingCount > 0 ? (
              <RatingStars rating={product.ratingAvg} count={product.ratingCount} size={16} />
            ) : (
              <span className="text-xs font-semibold text-muted">No reviews yet - be the first</span>
            )}
          </a>

          <div className="mt-4 rounded border border-line bg-page/60 p-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-extrabold text-price">{formatZAR(product.price)}</span>
              {product.compareAtPrice ? (
                <span className="text-sm text-muted line-through">{formatZAR(product.compareAtPrice)}</span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted">Incl. 15% VAT &middot; Free delivery over R500</p>

            <div className="mt-3 flex items-center gap-2">
              {product.inStock ? (
                <Badge tone="green"><PackageCheck size={12} /> In stock</Badge>
              ) : (
                <Badge tone="gray">Out of stock</Badge>
              )}
              {product.lowStock && <Badge tone="orange">Only {product.stock} left</Badge>}
              {product.sku && <span className="text-[11px] text-muted">SKU {product.sku}</span>}
            </div>
          </div>

          <div className="mt-4 rounded border border-line p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Delivery estimate</p>
            <div className="mt-2 flex gap-2">
              <Input
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="Enter postal code"
                inputMode="numeric"
                className="h-9 max-w-40"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setDeliveryMessage(
                    postalCode.length === 4
                      ? `Delivering to ${postalCode}: ${formatDate(deliveryFrom.toISOString())} - ${formatDate(deliveryTo.toISOString())}`
                      : "Please enter a 4-digit South African postal code.",
                  )
                }
              >
                Check
              </Button>
            </div>
            <p className={`mt-2 text-xs font-semibold ${postalCode.length === 4 ? "text-success" : "text-muted"}`}>
              {deliveryMessage ??
                `Order today and receive it between ${formatDate(deliveryFrom.toISOString())} and ${formatDate(deliveryTo.toISOString())}.`}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(1, product.stock)} />
            <Button
              size="lg"
              className="min-w-[170px] flex-1"
              disabled={!product.inStock || addToCart.isPending}
              onClick={() => requireLogin() && addToCart.mutate()}
            >
              <ShoppingCart size={18} />
              {addToCart.isPending ? "Adding..." : "Add to Cart"}
            </Button>
            <Button
              size="lg"
              variant="deal"
              className="min-w-[130px] flex-1"
              disabled={!product.inStock || buyNow.isPending}
              onClick={() => requireLogin() && buyNow.mutate()}
            >
              Buy Now
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="min-w-12"
              aria-label="Add to wishlist"
              onClick={() => requireLogin() && addToWishlist.mutate()}
            >
              <Heart size={18} />
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="rounded-lg border border-line bg-white p-5">
          <h2 className="text-lg font-extrabold text-ink">Product description</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">
            {product.description ?? "No description available for this product."}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 text-sm">
          <h2 className="text-base font-extrabold text-ink">Product details</h2>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between gap-3 border-b border-line pb-2">
              <dt className="text-muted">Brand</dt><dd className="font-semibold">{product.brand ?? "-"}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-line pb-2">
              <dt className="text-muted">Category</dt><dd className="font-semibold">{product.categoryName}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-line pb-2">
              <dt className="text-muted">SKU</dt><dd className="font-semibold">{product.sku ?? "-"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Availability</dt>
              <dd className={`font-semibold ${product.inStock ? "text-success" : "text-price"}`}>
                {product.inStock ? `${product.stock} in stock` : "Out of stock"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <section id="reviews" className="mt-5 rounded-lg border border-line bg-white p-5">
        <h2 className="text-lg font-extrabold text-ink">Customer reviews</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-[260px_1fr]">
          <div>
            <p className="text-4xl font-extrabold text-ink">{Number(reviewSummary?.average ?? 0).toFixed(1)}</p>
            <RatingStars rating={reviewSummary?.average ?? 0} showCount={false} size={18} />
            <p className="mt-1 text-xs text-muted">{reviewSummary?.count ?? 0} review(s)</p>
            <div className="mt-3 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = Number(reviewSummary?.distribution?.[String(star)] ?? 0);
                const total = reviewSummary?.count ?? 0;
                const width = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-[11px] text-muted">
                    <span className="w-3">{star}</span>
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    <div className="h-2 flex-1 overflow-hidden rounded bg-gray-100">
                      <div className="h-full rounded bg-amber-400" style={{ width: `${width}%` }} />
                    </div>
                    <span className="w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {reviewSummary?.reviews.content.length ? (
              reviewSummary.reviews.content.map((review) => (
                <div key={review.id} className="rounded border border-line p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <RatingStars rating={review.rating} showCount={false} size={13} />
                    <span className="text-xs font-bold text-ink">{review.title || "Customer review"}</span>
                    {review.verifiedPurchase && (
                      <Badge tone="green"><BadgeCheck size={12} /> Verified purchase</Badge>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-muted">{review.body}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {review.customerName} &middot; {formatDate(review.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded border border-dashed border-line p-6 text-center text-sm text-muted">
                No reviews yet. Be the first to review this product.
              </p>
            )}

            {reviewSummary && reviewSummary.reviews.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" disabled={reviewPage === 0} onClick={() => setReviewPage((p) => p - 1)}>
                  Previous
                </Button>
                <span className="text-xs text-muted">
                  Page {reviewPage + 1} of {reviewSummary.reviews.totalPages}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={reviewPage >= reviewSummary.reviews.totalPages - 1}
                  onClick={() => setReviewPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}

            <div className="rounded border border-line bg-page/50 p-4">
              <p className="text-sm font-bold text-ink">Write a review</p>
              {!isAuthenticated ? (
                <p className="mt-1 text-xs text-muted">
                  <Link
                    to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
                    className="font-semibold text-brand hover:underline"
                  >
                    Sign in
                  </Link>{" "}
                  to review this product.
                </p>
              ) : (
                <form
                  className="mt-3 space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    submitReview.mutate();
                  }}
                >
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} star`}
                        className="p-0.5"
                      >
                        <Star
                          size={22}
                          className={star <= rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"}
                        />
                      </button>
                    ))}
                  </div>
                  <Field label="Title">
                    <Input
                      value={reviewTitle}
                      onChange={(event) => setReviewTitle(event.target.value)}
                      placeholder="Summarise your experience"
                      maxLength={120}
                    />
                  </Field>
                  <Field label="Review">
                    <Textarea
                      value={reviewBody}
                      onChange={(event) => setReviewBody(event.target.value)}
                      rows={3}
                      placeholder="What did you like or dislike?"
                      maxLength={2000}
                    />
                  </Field>
                  <Button type="submit" size="sm" disabled={submitReview.isPending}>
                    {submitReview.isPending ? "Submitting..." : "Submit review"}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {suggestions && suggestions.content.some((item) => item.id !== product.id) && (
        <section className="mt-6">
          <h2 className="mb-3 text-xl font-extrabold text-ink">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {suggestions.content
              .filter((item) => item.id !== product.id)
              .slice(0, 4)
              .map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

function addBusinessDays(date: Date, days: number): Date {
  const result = new Date(date);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return result;
}
