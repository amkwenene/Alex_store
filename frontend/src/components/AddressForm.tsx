import { useState } from "react";
import type { Address, AddressInput, Province } from "../types";
import { Button, Field, Input, Select } from "./ui";
import { provinceLabel } from "../lib/format";

const provinces: Province[] = [
  "GAUTENG",
  "WESTERN_CAPE",
  "KWAZULU_NATAL",
  "EASTERN_CAPE",
  "FREE_STATE",
  "LIMPOPO",
  "MPUMALANGA",
  "NORTH_WEST",
  "NORTHERN_CAPE",
];

const empty: AddressInput = {
  label: "Home",
  line1: "",
  line2: "",
  city: "",
  province: "GAUTENG",
  postalCode: "",
  country: "South Africa",
  defaultAddress: true,
};

export function AddressForm({
  initial,
  submitting,
  onSubmit,
  onCancel,
}: {
  initial?: Address;
  submitting?: boolean;
  onSubmit: (payload: AddressInput) => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<AddressInput>(
    initial
      ? {
          label: initial.label,
          line1: initial.line1,
          line2: initial.line2 ?? "",
          city: initial.city,
          province: initial.province,
          postalCode: initial.postalCode,
          country: initial.country,
          defaultAddress: initial.defaultAddress,
        }
      : empty,
  );

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ ...form, country: form.country || "South Africa" });
      }}
    >
      <Field label="Label">
        <Input value={form.label} onChange={(event) => set("label", event.target.value)} required maxLength={40} />
      </Field>
      <Field label="Postal code">
        <Input
          value={form.postalCode}
          onChange={(event) => set("postalCode", event.target.value.replace(/\D/g, "").slice(0, 4))}
          required
          inputMode="numeric"
          pattern="\d{4}"
          placeholder="2196"
        />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Street address">
          <Input value={form.line1} onChange={(event) => set("line1", event.target.value)} required maxLength={180} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Suburb / complex (optional)">
          <Input value={form.line2 ?? ""} onChange={(event) => set("line2", event.target.value)} maxLength={180} />
        </Field>
      </div>
      <Field label="City">
        <Input value={form.city} onChange={(event) => set("city", event.target.value)} required maxLength={80} />
      </Field>
      <Field label="Province">
        <Select value={form.province} onChange={(event) => set("province", event.target.value as Province)}>
          {provinces.map((province) => (
            <option key={province} value={province}>{provinceLabel(province)}</option>
          ))}
        </Select>
      </Field>
      <label className="flex items-center gap-2 text-sm text-muted sm:col-span-2">
        <input
          type="checkbox"
          checked={form.defaultAddress}
          onChange={(event) => set("defaultAddress", event.target.checked)}
          className="h-4 w-4 accent-brand"
        />
        Use as my default delivery address
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save address"}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
