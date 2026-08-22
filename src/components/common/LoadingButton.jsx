import { LoaderCircle } from "lucide-react";

export default function LoadingButton({ loading, loadingText, children, className = "", disabled, ...props }) {
  return (
    <button className={className} disabled={disabled || loading} {...props}>
      {loading && <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />}
      <span className="inline-flex items-center gap-2">{loading ? loadingText : children}</span>
    </button>
  );
}
