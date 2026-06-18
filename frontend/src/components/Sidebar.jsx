import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Boxes,
  Building2,
  LayoutDashboard,
  Package,
  ReceiptText,
  Tags,
  Truck,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/suppliers", label: "Suppliers", icon: Truck },
  { to: "/warehouses", label: "Warehouses", icon: Building2 },
  { to: "/stock-in", label: "Stock In", icon: ArrowDownCircle },
  { to: "/stock-out", label: "Stock Out", icon: ArrowUpCircle },
  { to: "/transactions", label: "Transactions", icon: ReceiptText },
  { to: "/low-stock", label: "Low Stock", icon: AlertTriangle },
];

export default function Sidebar({ open = false, onClose }) {
  const content = (
    <>
      <div className="flex h-16 items-center justify-between gap-3 border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-teal-500 p-2 text-white">
            <Boxes size={20} />
          </div>
          <div>
            <p className="text-sm font-semibold">Inventory</p>
            <p className="text-xs text-stone-300">MVP Console</p>
          </div>
        </div>
        <button type="button" className="rounded-lg p-2 text-stone-300 hover:bg-white/10 md:hidden" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <nav className="space-y-1 p-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive ? "bg-white text-stone-950" : "text-stone-300 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {open ? <button type="button" aria-label="Close navigation" className="fixed inset-0 z-40 bg-stone-950/50 md:hidden" onClick={onClose} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-stone-200 bg-stone-950 text-white transition-transform md:static md:z-auto md:min-h-screen md:w-64 md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        {content}
      </aside>
    </>
  );
}
