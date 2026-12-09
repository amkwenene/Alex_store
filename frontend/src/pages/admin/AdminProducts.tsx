import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search } from "lucide-react";
import { adminApi, apiErrorMessage, catalogApi } from "../../api";
import { useToast } from "../../components/Toast";
import { formatZAR } from "../../lib/format";
import { Badge, Button, Field, Input, Spinner, Textarea } from "../../components/ui";
import { Modal } from "../../components/Modal";
import type { ProductDetail, ProductInput } from "../../types";

interface FormState {
  name: string;
  brand: string;
  categoryId: string;
  price: string;
  compareAtPrice: string;
  sku: string;
  stock: string;
  lowStockThreshold: string;
  imageUrl: string;
  description: string;
  active: boolean;
}

const emptyForm: FormState = {
  name: "",
  brand: "",
  categoryId: "",
  price: "",
  compareAtPrice: "",
  sku: "",
  stock: "0",
  lowStockThreshold: "10",
  imageUrl: "",
  description: "",
  active: true,
};

export function AdminProducts() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["admin", "products", search],
    queryFn: () => adminApi.products(search || undefined),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: catalogApi.categories,
  });

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, categoryId: categories[0] ? String(categories[0].id) : "" });
    setModalOpen(true);
  };

  const openEdit = (product: ProductDetail) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand ?? "",
      categoryId: String(product.categoryId),
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
      sku: product.sku ?? "",
      stock: String(product.stock),
      lowStockThreshold: "10",
      imageUrl: product.imageUrl ?? "",
      description: product.description ?? "",
      active: true,
    });
    setModalOpen(true);
  };

  const payload = (): ProductInput => ({
    name: form.name.trim(),
    brand: form.brand.trim() || undefined,
    categoryId: Number(form.categoryId),
    price: Number(form.price),
    compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
    sku: form.sku.trim(),
    stock: Number(form.stock),
    lowStockThreshold: Number(form.lowStockThreshold),
    imageUrl: form.imageUrl.trim() || undefined,
    description: form.description.trim() || undefined,
    active: form.active,
  });

  const save = useMutation({
    mutationFn: () =>
      editingId ? adminApi.updateProduct(editingId, payload()) : adminApi.createProduct(payload()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setModalOpen(false);
      toast.success(editingId ? "Product updated." : "Product created.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Products</h1>
          <p className="text-sm text-muted">{products.length} product(s) in the catalogue.</p>
        </div>
        <Button onClick={openCreate}><Plus size={15} /> Add product</Button>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-line bg-white p-2">
        <Search size={16} className="ml-1 text-muted" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or brand"
          className="border-0 focus:ring-0"
        />
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-page text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2">Product</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2 text-right">Price</th>
                <th className="px-4 py-2 text-right">Stock</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-page/40">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={product.imageUrl || "https://placehold.co/80x80/e6f1fb/0066cc?text=AS"}
                        alt={product.name}
                        className="h-10 w-10 rounded border border-line object-cover"
                      />
                      <div>
                        <p className="line-clamp-1 max-w-[240px] font-semibold text-ink">{product.name}</p>
                        <p className="text-[11px] text-muted">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-xs text-muted">{product.categoryName}</td>
                  <td className="px-4 py-2 text-right font-semibold">{formatZAR(product.price)}</td>
                  <td className="px-4 py-2 text-right">
                    <span className={product.stock <= 10 ? "font-bold text-deal" : ""}>{product.stock}</span>
                  </td>
                  <td className="px-4 py-2">
                    <Badge tone={product.inStock ? (product.lowStock ? "orange" : "green") : "gray"}>
                      {product.inStock ? (product.lowStock ? "Low" : "In stock") : "Out"}
                    </Badge>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Button size="sm" variant="secondary" onClick={() => openEdit(product)}>
                      <Pencil size={13} /> Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingId ? "Edit product" : "Add product"}
        onClose={() => setModalOpen(false)}
        wide
      >
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <div className="sm:col-span-2">
            <Field label="Product name">
              <Input value={form.name} onChange={(event) => set("name", event.target.value)} required maxLength={180} />
            </Field>
          </div>
          <Field label="Brand">
            <Input value={form.brand} onChange={(event) => set("brand", event.target.value)} maxLength={80} />
          </Field>
          <Field label="SKU">
            <Input value={form.sku} onChange={(event) => set("sku", event.target.value.toUpperCase())} required maxLength={40} />
          </Field>
          <Field label="Price (ZAR, VAT incl.)">
            <Input type="number" min={0.01} step="0.01" value={form.price} onChange={(event) => set("price", event.target.value)} required />
          </Field>
          <Field label="Compare-at price (optional)">
            <Input type="number" min={0.01} step="0.01" value={form.compareAtPrice} onChange={(event) => set("compareAtPrice", event.target.value)} />
          </Field>
          <Field label="Stock quantity">
            <Input type="number" min={0} value={form.stock} onChange={(event) => set("stock", event.target.value)} required />
          </Field>
          <Field label="Low stock threshold">
            <Input type="number" min={0} value={form.lowStockThreshold} onChange={(event) => set("lowStockThreshold", event.target.value)} required />
          </Field>
          <Field label="Category">
            <select
              value={form.categoryId}
              onChange={(event) => set("categoryId", event.target.value)}
              required
              className="h-10 w-full rounded border border-line bg-white px-3 text-sm"
            >
              <option value="" disabled>Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Image URL">
            <Input value={form.imageUrl} onChange={(event) => set("imageUrl", event.target.value)} placeholder="https://..." maxLength={500} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description">
              <Textarea rows={4} value={form.description} onChange={(event) => set("description", event.target.value)} maxLength={4000} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
            <input type="checkbox" checked={form.active} onChange={(event) => set("active", event.target.checked)} className="h-4 w-4 accent-brand" />
            Product is active and visible in the store
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save product"}</Button>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
