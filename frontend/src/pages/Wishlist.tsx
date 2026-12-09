import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { apiErrorMessage, cartApi, wishlistApi } from "../api";
import { useToast } from "../components/Toast";
import { formatZAR } from "../lib/format";
import { Button, EmptyState, Spinner } from "../components/ui";

export function Wishlist() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data: items = [], isLoading } = useQuery({ queryKey: ["wishlist"], queryFn: wishlistApi.list });

  const remove = useMutation({
    mutationFn: (productId: number) => wishlistApi.remove(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from your wishlist.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const addToCart = useMutation({
    mutationFn: (productId: number) => cartApi.add(productId, 1),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart"], cart);
      toast.success("Added to your cart.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex items-center gap-2">
        <Heart className="text-price" size={22} />
        <h1 className="text-2xl font-extrabold text-ink">My wishlist</h1>
      </div>
      <p className="mt-1 text-sm text-muted">Save products you love and buy them when the price is right.</p>

      {items.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Your wishlist is empty"
            message="Tap the heart on any product to save it here."
            action={<Link to="/products"><Button>Browse products</Button></Link>}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-white p-3 sm:flex-nowrap">
              <Link to={`/products/${item.slug}`} className="shrink-0">
                <img
                  src={item.imageUrl || "https://placehold.co/120x120/e6f1fb/0066cc?text=AS"}
                  alt={item.name}
                  className="h-20 w-20 rounded border border-line object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${item.slug}`} className="line-clamp-2 text-sm font-bold text-ink hover:text-brand">
                  {item.name}
                </Link>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-ink">{formatZAR(item.price)}</span>
                  {item.compareAtPrice && (
                    <span className="text-xs text-muted line-through">{formatZAR(item.compareAtPrice)}</span>
                  )}
                </div>
                <p className={`text-[11px] font-semibold ${item.inStock ? "text-success" : "text-muted"}`}>
                  {item.inStock ? "In stock" : "Out of stock"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  disabled={!item.inStock || addToCart.isPending}
                  onClick={() => addToCart.mutate(item.productId)}
                >
                  <ShoppingCart size={14} /> Add to cart
                </Button>
                <button
                  onClick={() => remove.mutate(item.productId)}
                  className="rounded p-2 text-muted transition hover:bg-red-50 hover:text-price"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
