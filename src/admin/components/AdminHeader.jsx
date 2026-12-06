import { Menu, Bell, ShieldCheck } from "lucide-react";

function AdminHeader({ onMenuClick, title = "Dashboard" }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* Left section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-border p-2 text-muted transition-colors hover:bg-surface-secondary lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>

        <div>
          <h1 className="text-lg font-bold sm:text-xl">{title}</h1>

          <p className="hidden text-xs text-muted sm:block">
            Welcome to LMTH SHOP Administration
          </p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-border px-3 py-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-muted">System Online</span>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
          <ShieldCheck size={20} />
        </div>
      </div>
    </header>
  );
}

export default AdminHeader;
