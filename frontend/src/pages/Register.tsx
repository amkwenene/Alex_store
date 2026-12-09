import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { Button, Field, Input } from "../components/ui";

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const redirect = searchParams.get("redirect") || "/";

  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await register({
        email: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone || undefined,
      });
      toast.success(`Welcome to AlexStore, ${user.firstName}!`);
      navigate(redirect, { replace: true });
    } catch (caught) {
      setError(apiErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-lg border border-line bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-ink">Create your account</h1>
      <p className="mt-1 text-sm text-muted">
        Already have an account?{" "}
        <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-brand hover:underline">
          Sign in
        </Link>
      </p>

      <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <Input value={form.firstName} onChange={(event) => set("firstName", event.target.value)} required maxLength={80} />
        </Field>
        <Field label="Last name">
          <Input value={form.lastName} onChange={(event) => set("lastName", event.target.value)} required maxLength={80} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Email address">
            <Input type="email" value={form.email} onChange={(event) => set("email", event.target.value)} required autoComplete="email" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Mobile number (optional)">
            <Input value={form.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+27 82 123 4567" maxLength={20} />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Password" hint="At least 8 characters.">
            <Input
              type="password"
              value={form.password}
              onChange={(event) => set("password", event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </Field>
        </div>
        {error && <p className="rounded bg-red-50 px-3 py-2 text-xs font-semibold text-price sm:col-span-2">{error}</p>}
        <div className="sm:col-span-2">
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </div>
      </form>
      <p className="mt-4 text-center text-[11px] text-muted">
        By creating an account you agree to our terms and privacy policy.
      </p>
    </div>
  );
}
