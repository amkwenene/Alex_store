import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { adminApi, apiErrorMessage } from "../../api";
import { useToast } from "../../components/Toast";
import { formatDate, formatZAR } from "../../lib/format";
import { Badge, Button, Field, Input, Select, Spinner } from "../../components/ui";
import { Modal } from "../../components/Modal";
import type { Coupon } from "../../types";

interface FormState {
  code: string;
  type: "PERCENT" | "FIXED";
  value: string;
  minOrderTotal: string;
  maxUses: string;
  startsAt: string;
  expiresAt: string;
  active: boolean;
}

const today = new Date();
const inNinetyDays = new Date();
inNinetyDays.setDate(inNinetyDays.getDate() + 90);

const emptyForm: FormState = {
  code: "",
  type: "PERCENT",
  value: "10",
  minOrderTotal: "0",
  maxUses: "100",
  startsAt: today.toISOString().slice(0, 10),
  expiresAt: inNinetyDays.toISOString().slice(0, 10),
  active: true,
};

export function AdminCoupons() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: adminApi.coupons,
  });

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      minOrderTotal: String(coupon.minOrderTotal),
      maxUses: String(coupon.maxUses),
      startsAt: coupon.startsAt.slice(0, 10),
      expiresAt: coupon.expiresAt.slice(0, 10),
      active: coupon.active,
    });
    setOpen(true);
  };

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        minOrderTotal: Number(form.minOrderTotal),
        maxUses: Number(form.maxUses),
        startsAt: new Date(`${form.startsAt}T00:00:00`).toISOString(),
        expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString(),
        active: form.active,
      };
      return editingId ? adminApi.updateCoupon(editingId, payload) : adminApi.createCoupon(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      setOpen(false);
      toast.success(editingId ? "Coupon updated." : "Coupon created.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => adminApi.deactivateCoupon(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
      toast.success("Coupon deactivated.");
    },
    onError: (error) => toast.error(apiErrorMessage(error)),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Coupons</h1>
          <p className="text-sm text-muted">Create percentage or rand-value discounts.</p>
        </div>
        <Button onClick={openCreate}><Plus size={15} /> New coupon</Button>
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full min-w-[780px] text-sm">
            <thead className="bg-page text-left text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-2">Code</th>
                <th className="px-4 py-2">Discount</th>
                <th className="px-4 py-2">Min spend</th>
                <th className="px-4 py-2">Usage</th>
                <th className="px-4 py-2">Valid</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="hover:bg-page/40">
                  <td className="px-4 py-2 font-extrabold text-ink">{coupon.code}</td>
                  <td className="px-4 py-2">
                    {coupon.type === "PERCENT" ? `${coupon.value}%` : formatZAR(coupon.value)}
                  </td>
                  <td className="px-4 py-2 text-xs text-muted">{formatZAR(coupon.minOrderTotal)}</td>
                  <td className="px-4 py-2 text-xs text-muted">{coupon.usedCount} / {coupon.maxUses}</td>
                  <td className="px-4 py-2 text-xs text-muted">
                    {formatDate(coupon.startsAt)} - {formatDate(coupon.expiresAt)}
                  </td>
                  <td className="px-4 py-2">
                    <Badge tone={coupon.active ? "green" : "gray"}>{coupon.active ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(coupon)}>
                        <Pencil size={13} />
                      </Button>
                      {coupon.active && (
                        <Button size="sm" variant="danger" onClick={() => deactivate.mutate(coupon.id)}>
                          <Trash2 size={13} />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No coupons yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} title={editingId ? "Edit coupon" : "New coupon"} onClose={() => setOpen(false)}>
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <Field label="Code">
            <Input value={form.code} onChange={(event) => set("code", event.target.value.toUpperCase())} required maxLength={40} />
          </Field>
          <Field label="Type">
            <Select value={form.type} onChange={(event) => set("type", event.target.value as "PERCENT" | "FIXED")}>
              <option value="PERCENT">Percentage off</option>
              <option value="FIXED">Fixed rand amount</option>
            </Select>
          </Field>
          <Field label={form.type === "PERCENT" ? "Percentage (%)" : "Amount (ZAR)"}>
            <Input type="number" min={0.01} step="0.01" value={form.value} onChange={(event) => set("value", event.target.value)} required />
          </Field>
          <Field label="Minimum spend (ZAR)">
            <Input type="number" min={0} step="0.01" value={form.minOrderTotal} onChange={(event) => set("minOrderTotal", event.target.value)} required />
          </Field>
          <Field label="Maximum uses">
            <Input type="number" min={1} value={form.maxUses} onChange={(event) => set("maxUses", event.target.value)} required />
          </Field>
          <Field label="Active">
            <select
              value={form.active ? "yes" : "no"}
              onChange={(event) => set("active", event.target.value === "yes")}
              className="h-10 w-full rounded border border-line bg-white px-3 text-sm"
            >
              <option value="yes">Active</option>
              <option value="no">Inactive</option>
            </select>
          </Field>
          <Field label="Starts">
            <Input type="date" value={form.startsAt} onChange={(event) => set("startsAt", event.target.value)} required />
          </Field>
          <Field label="Expires">
            <Input type="date" value={form.expiresAt} onChange={(event) => set("expiresAt", event.target.value)} required />
          </Field>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save coupon"}</Button>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
