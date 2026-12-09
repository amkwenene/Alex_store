import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Boxes, Save } from "lucide-react";
import { adminApi, apiErrorMessage, catalogApi } from "../../api";
import { useToast } from "../../components/Toast";
import { Badge, Button, Field, Input, Select, Spinner } from "../../components/ui";
import type { InventoryRow } from "../../types";

export function AdminInventory() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [category, setCategory] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [bulk, setBulk] = useState({ categoryId: "", mode: "ADD" as "ADD" | "SET", quantity: "10" });

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: catalogApi.categories });
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin", "inventory", category, lowStockOnly],
    queryFn: () => adminApi.inventory({ category: category || undefined, lowStock: lowStockOnly }),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  const saveRow = useMutation({
    mutationFn: ({ productId, quantity, threshold }: { productId: number; quantity: number; threshold: number }) =>
      adminApi.updateInventory(productId, { quantity, lowStockThreshold: threshold }),
    onSuccess: () => {
      refresh();
      toast.success("Stock updated.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const bulkUpdate = useMutation({
    mutationFn: () =>
      adminApi.bulkInventory({
        categoryId: Number(bulk.categoryId),
        mode: bulk.mode,
        quantity: Number(bulk.quantity),
      }),
    onSuccess: (updated) => {
      refresh();
      toast.success(`Updated stock for ${updated.length} product(s).`);
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const lowStockCount = rows.filter((row) => row.lowStock).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Inventory</h1>
          <p className="text-sm text-muted">
            {rows.length} row(s) &middot; <span className="font-semibold text-deal">{lowStockCount} low stock</span>
          </p>
        </div>
      </div>

      <section className="rounded-md border border-line bg-white p-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink">
          <Boxes size={16} className="text-brand" /> Bulk update by category
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <Field label="Category">
            <Select value={bulk.categoryId} onChange={(event) => setBulk({ ...bulk, categoryId: event.target.value })}>
              <option value="">Select category</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Mode">
            <Select value={bulk.mode} onChange={(event) => setBulk({ ...bulk, mode: event.target.value as "ADD" | "SET" })}>
              <option value="ADD">Add units</option>
              <option value="SET">Set quantity</option>
            </Select>
          </Field>
          <Field label="Quantity">
            <Input
              type="number"
              min={0}
              value={bulk.quantity}
              onChange={(event) => setBulk({ ...bulk, quantity: event.target.value })}
            />
          </Field>
          <div className="flex items-end">
            <Button
              className="w-full"
              disabled={!bulk.categoryId || bulkUpdate.isPending}
              onClick={() => bulkUpdate.mutate()}
            >
              {bulkUpdate.isPending ? "Updating..." : "Apply to category"}
            </Button>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-white p-3">
        <span className="text-xs font-bold uppercase tracking-wide text-muted">Filters</span>
        <Select value={category} onChange={(event) => setCategory(event.target.value)} className="w-52!">
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.slug}>{item.name}</option>
          ))}
        </Select>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(event) => setLowStockOnly(event.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          Low stock only
        </label>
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
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2 text-right">Quantity</th>
                <th className="px-4 py-2 text-right">Threshold</th>
                <th className="px-4 py-2">State</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <InventoryEditor
                  key={`${row.productId}-${row.quantity}-${row.lowStockThreshold}`}
                  row={row}
                  saving={saveRow.isPending}
                  onSave={(quantity, threshold) =>
                    saveRow.mutate({ productId: row.productId, quantity, threshold })
                  }
                />
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No inventory rows match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function InventoryEditor({
  row,
  saving,
  onSave,
}: {
  row: InventoryRow;
  saving: boolean;
  onSave: (quantity: number, threshold: number) => void;
}) {
  const [quantity, setQuantity] = useState(String(row.quantity));
  const [threshold, setThreshold] = useState(String(row.lowStockThreshold));

  return (
    <tr className="hover:bg-page/40">
      <td className="px-4 py-2 font-semibold text-ink">{row.productName}</td>
      <td className="px-4 py-2 text-xs text-muted">{row.categoryName}</td>
      <td className="px-4 py-2 text-xs text-muted">{row.sku}</td>
      <td className="px-4 py-2 text-right">
        <Input
          type="number"
          min={0}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          className="ml-auto h-8 w-20! text-right"
        />
      </td>
      <td className="px-4 py-2 text-right">
        <Input
          type="number"
          min={0}
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
          className="ml-auto h-8 w-20! text-right"
        />
      </td>
      <td className="px-4 py-2">
        <Badge tone={row.available === 0 ? "gray" : row.lowStock ? "orange" : "green"}>
          {row.available === 0 ? "Out" : row.lowStock ? "Low" : "OK"}
        </Badge>
      </td>
      <td className="px-4 py-2 text-right">
        <Button
          size="sm"
          variant="secondary"
          disabled={saving || (quantity === String(row.quantity) && threshold === String(row.lowStockThreshold))}
          onClick={() => onSave(Number(quantity), Number(threshold))}
        >
          <Save size={13} /> Save
        </Button>
      </td>
    </tr>
  );
}
