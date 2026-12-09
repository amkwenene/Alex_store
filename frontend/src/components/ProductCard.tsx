import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, ShoppingCart } from "lucide-react";
import type { ProductCard as ProductCardType } from "../types";
import { cartApi, apiErrorMessage, wishlistApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";
import { formatZAR } from "../lib/format";
import { RatingStars } from "./RatingStars";
import { Button } from "./ui";

export function ProductCard({ product }: { product: ProductCardType }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const toast = useToast();

  const addToCart = useMutation({
    mutationFn: () => cartApi.add(product.id, 1),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart"], cart);
      toast.success(`${product.name} added to your cart.`);
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const addToWishlist = useMutation({
    mutationFn: () => wishlistApi.add(product.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Saved to your wishlist.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const requireLogin = () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return false;
    }
    return true;
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-white transition hover:border-brand/40 hover:shadow-sm">
      <div className="relative">
        <Link to={`/products/${product.slug}`} className="block bg-white">
          <img
            src={product.imageUrl || "https://placehold.co/700x700/e6f1fb/0066cc?text=AlexStore"}
            alt={product.name}
            loading="lazy"
            className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </Link>
        {product.discountPercent ? (
          <span className="absolute left-2 top-2 rounded bg-price px-1.5 py-0.5 text-[11px] font-extrabold text-white">
            -{product.discountPercent}%
          </span>
        ) : null}
        <button
          type="button"
          aria-label="Add to wishlist"
          onClick={() => requireLogin() && addToWishlist.mutate()}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-muted shadow-sm transition hover:text-price"
        >
          <Heart size={15} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        {product.brand && (
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{product.brand}</p>
        )}
        <Link
          to={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-ink hover:text-brand"
        >
          {product.name}
        </Link>
        {product.ratingCount > 0 ? (
          <RatingStars rating={product.ratingAvg} count={product.ratingCount} size={12} />
        ) : (
          <p className="text-xs text-muted">No reviews yet</p>
        )}

        <div className="mt-auto space-y-2 pt-1">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-ink">{formatZAR(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-xs text-muted line-through">{formatZAR(product.compareAtPrice)}</span>
            ) : null}
          </div>

          {product.inStock ? (
            product.lowStock ? (
              <p className="text-[11px] font-semibold text-deal">Only {product.stock} left</p>
            ) : (
              <p className="text-[11px] font-semibold text-success">In stock</p>
            )
          ) : (
            <p className="text-[11px] font-semibold text-muted">Out of stock</p>
          )}

          <Button
            size="sm"
            className="w-full"
            disabled={!product.inStock || addToCart.isPending}
            onClick={() => requireLogin() && addToCart.mutate()}
          >
            <ShoppingCart size={14} />
            {addToCart.isPending ? "Adding..." : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
