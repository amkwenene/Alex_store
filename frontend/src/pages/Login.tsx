import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiErrorMessage } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { Button, Field, Input } from "../components/ui";

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const redirect = searchParams.get("redirect") || "/";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(user.role === "ADMIN" && redirect === "/" ? "/admin" : redirect, { replace: true });
    } catch (caught) {
      setError(apiErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  const useDemo = (type: "customer" | "admin") => {
    setEmail(type === "admin" ? "admin@alexstore.co.za" : "demo@alexstore.co.za");
    setPassword(type === "admin" ? "Admin123!" : "Demo123!");
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-0 overflow-hidden rounded-lg border border-line bg-white shadow-sm lg:grid-cols-2">
      <div className="hidden bg-gradient-to-br from-brand-dark to-brand p-8 text-white lg:block">
        <p className="text-2xl font-extrabold">Alex<span className="text-amber-300">Store</span>.</p>
        <h2 className="mt-10 text-3xl font-extrabold leading-tight">Welcome back.</h2>
        <p className="mt-2 text-sm text-white/80">
          Sign in to see your cart, track orders and check out faster.
        </p>
        <ul className="mt-8 space-y-3 text-sm text-white/80">
          <li>&bull; Free delivery on orders over R500</li>
          <li>&bull; Save favourites to your wishlist</li>
          <li>&bull; Review products you have bought</li>
        </ul>
      </div>
      <div className="p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-ink">Sign in</h1>
        <p className="mt-1 text-sm text-muted">
          New to AlexStore?{" "}
          <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email address">
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.co.za"
              autoComplete="email"
              required
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
              required
            />
          </Field>
          {error && <p className="rounded bg-red-50 px-3 py-2 text-xs font-semibold text-price">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 rounded border border-dashed border-line bg-page/60 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Demo accounts</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => useDemo("customer")}>
              Customer demo
            </Button>
            <Button size="sm" variant="secondary" onClick={() => useDemo("admin")}>
              Admin demo
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-muted">
            demo@alexstore.co.za / Demo123! &middot; admin@alexstore.co.za / Admin123!
          </p>
        </div>
      </div>
    </div>
  );
}
