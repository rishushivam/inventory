import { Inbox } from "lucide-react";

export default function EmptyState({ title = "No data found", message = "Try refreshing or adding a new record." }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white px-4 py-10 text-center">
      <div className="rounded-lg bg-stone-100 p-3 text-stone-500">
        <Inbox size={22} />
      </div>
      <p className="mt-3 text-sm font-semibold text-stone-950">{title}</p>
      <p className="mt-1 text-sm text-stone-500">{message}</p>
    </div>
  );
}
