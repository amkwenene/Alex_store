import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Trash2, UserCircle2 } from "lucide-react";
import { addressApi, apiErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { provinceLabel } from "../lib/format";
import { Badge, Button, EmptyState, Spinner } from "../components/ui";
import { AddressForm } from "../components/AddressForm";
import type { Address, AddressInput } from "../types";

export function Account() {
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  const { data: addresses = [], isLoading } = useQuery({ queryKey: ["addresses"], queryFn: addressApi.list });

  const create = useMutation({
    mutationFn: (payload: AddressInput) => addressApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setShowForm(false);
      toast.success("Address added.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AddressInput }) => addressApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setEditing(null);
      toast.success("Address updated.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: (id: number) => addressApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address removed.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  if (isLoading) return <Spinner />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-2xl font-extrabold text-ink">My account</h1>

      <div className="mt-4 grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-3">
          <div className="rounded-md border border-line bg-white p-4 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-light text-brand-dark">
              <UserCircle2 size={36} />
            </div>
            <p className="mt-2 text-base font-extrabold text-ink">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted">{user?.email}</p>
            <Badge tone={user?.role === "ADMIN" ? "orange" : "blue"} className="mt-2">
              {user?.role}
            </Badge>
          </div>
          <div className="rounded-md border border-line bg-white p-2 text-sm">
            <Link to="/orders" className="block rounded px-3 py-2 hover:bg-page">My orders</Link>
            <Link to="/wishlist" className="block rounded px-3 py-2 hover:bg-page">My wishlist</Link>
            <Link to="/cart" className="block rounded px-3 py-2 hover:bg-page">My cart</Link>
            {user?.role === "ADMIN" && (
              <Link to="/admin" className="block rounded px-3 py-2 font-semibold text-brand hover:bg-page">Admin dashboard</Link>
            )}
            <button onClick={logout} className="block w-full rounded px-3 py-2 text-left text-price hover:bg-red-50">
              Sign out
            </button>
          </div>
        </aside>

        <section className="rounded-md border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
                <MapPin size={18} className="text-brand" /> Delivery addresses
              </h2>
              <p className="text-xs text-muted">Saved addresses for faster checkout.</p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setShowForm((open) => !open);
              }}
            >
              <Plus size={14} /> Add address
            </Button>
          </div>

          {showForm && (
            <div className="mt-4 rounded border border-line p-4">
              <AddressForm
                submitting={create.isPending}
                onSubmit={(payload) => create.mutate(payload)}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {addresses.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No addresses saved" message="Add a delivery address to check out faster." />
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {addresses.map((address) => (
                <div key={address.id} className="rounded border border-line p-4 text-sm">
                  {editing?.id === address.id ? (
                    <AddressForm
                      initial={address}
                      submitting={update.isPending}
                      onSubmit={(payload) => update.mutate({ id: address.id, payload })}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-brand-dark">{address.label}</span>
                        <div className="flex items-center gap-1">
                          {address.defaultAddress && <Badge tone="green">Default</Badge>}
                          <button
                            className="rounded p-1 text-muted hover:text-brand"
                            aria-label="Edit address"
                            onClick={() => { setEditing(address); setShowForm(false); }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="rounded p-1 text-muted hover:text-price"
                            aria-label="Delete address"
                            onClick={() => {
                              if (window.confirm("Delete this address?")) remove.mutate(address.id);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 font-semibold text-ink">{address.line1}</p>
                      {address.line2 && <p className="text-muted">{address.line2}</p>}
                      <p className="text-muted">{address.city}, {provinceLabel(address.province)} {address.postalCode}</p>
                      <p className="text-muted">{address.country}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
