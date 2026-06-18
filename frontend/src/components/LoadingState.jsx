import { Loader2 } from "lucide-react";

export default function LoadingState({ label = "Loading..." }) {
  return (
    <div className="panel flex items-center gap-3 p-5 text-sm font-medium text-stone-600">
      <Loader2 className="animate-spin text-teal-700" size={18} />
      {label}
    </div>
  );
}
