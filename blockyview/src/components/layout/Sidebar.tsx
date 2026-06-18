import { NavLink } from "react-router-dom";
import { LayoutDashboard, Blocks, ArrowLeftRight, Network, BarChart3, Settings2 } from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  onOpenAbi: () => void;
}

const NAV_ITEMS = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/blocks", icon: Blocks, label: "Blocks" },
  { to: "/transactions", icon: ArrowLeftRight, label: "Transactions" },
  { to: "/graph", icon: Network, label: "Address Graph" },
  { to: "/metrics", icon: BarChart3, label: "Gas Metrics" },
] as const;

export function Sidebar({ onOpenAbi }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <nav
      className={`flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface-raised)] transition-all duration-200 ${
        collapsed ? "w-16" : "w-56"
      }`}
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-end p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]"
        >
          <span className="text-xs">{collapsed ? "»" : "«"}</span>
        </button>
      </div>

      <ul className="flex flex-1 flex-col gap-1 px-2">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--color-accent)] text-white"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)] hover:text-[var(--color-text-primary)]"
                }`
              }
              title={collapsed ? label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="border-t border-[var(--color-border)] p-2">
        <button
          onClick={onOpenAbi}
          className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)] hover:text-[var(--color-text-primary)]"
          title={collapsed ? "ABI Manager" : undefined}
        >
          <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>ABI Manager</span>}
        </button>
      </div>
    </nav>
  );
}
