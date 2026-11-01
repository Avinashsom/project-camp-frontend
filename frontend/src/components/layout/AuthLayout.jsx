import { Outlet } from "react-router-dom";
import ContourArt from "@/components/layout/ContourArt";
import Logo from "@/components/layout/Logo";

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-spruce-900 text-white lg:block">
        <ContourArt className="absolute inset-0 h-full w-full text-spruce-300" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo className="text-white" />
          <div className="max-w-md">
            <p className="font-display text-4xl font-semibold leading-tight tracking-tight">
              Every project has a route. Keep the whole team on it.
            </p>
            <p className="mt-4 text-spruce-100">
              Organize projects, assign tasks, check off subtasks and keep notes in one shared place.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo className="text-ink-900" />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
