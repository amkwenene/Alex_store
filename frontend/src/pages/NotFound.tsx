import { Link } from "react-router-dom";
import { Button } from "../components/ui";

export function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-muted">The page you are looking for does not exist or has moved.</p>
      <Link to="/" className="mt-5 inline-block">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
