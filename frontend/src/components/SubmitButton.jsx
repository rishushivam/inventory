import { Loader2 } from "lucide-react";

export default function SubmitButton({ children, loading = false, icon: Icon, className = "", ...props }) {
  return (
    <button type="submit" className={`btn-primary ${className}`} {...props} disabled={loading || props.disabled}>
      {loading ? <Loader2 className="animate-spin" size={16} /> : Icon ? <Icon size={16} /> : null}
      {children}
    </button>
  );
}
