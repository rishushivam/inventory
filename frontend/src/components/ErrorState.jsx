import { AlertTriangle } from "lucide-react";

export default function ErrorState({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-800">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 shrink-0" size={18} />
        <div className="min-w-0">
          <p className="text-sm font-semibold">Unable to complete request</p>
          <p className="mt-1 text-sm">{message}</p>
          {onRetry ? (
            <button type="button" className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100" onClick={onRetry}>
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
