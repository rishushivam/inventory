import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

export default function SortButton({ label, sortKey, sortConfig, onSort }) {
  const active = sortConfig.key === sortKey;
  const Icon = active ? (sortConfig.direction === "asc" ? ArrowUp : ArrowDown) : ChevronsUpDown;

  return (
    <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold uppercase text-stone-500 hover:text-stone-900" onClick={() => onSort(sortKey)}>
      {label}
      <Icon size={13} />
    </button>
  );
}
