import { Link } from "react-router-dom";
import Logo from "@/components/layout/Logo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo className="text-ink-900" dark />
      <h1 className="mt-6 text-4xl font-semibold">This trail does not exist</h1>
      <p className="max-w-md text-ink-600">The page you are looking for was moved or never existed.</p>
      <Link
        to="/projects"
        className="rounded-lg bg-spruce-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-spruce-800"
      >
        Go to your projects
      </Link>
    </div>
  );
}
