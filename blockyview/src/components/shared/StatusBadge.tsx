import { CheckCircle, XCircle } from "lucide-react";

interface StatusBadgeProps {
  success: boolean;
  className?: string;
}

export function StatusBadge({ success, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium ${
        success
          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      } ${className}`}
      role="status"
      aria-label={success ? "Success" : "Reverted"}
    >
      {success ? (
        <CheckCircle className="h-3 w-3" aria-hidden="true" />
      ) : (
        <XCircle className="h-3 w-3" aria-hidden="true" />
      )}
      {success ? "Success" : "Reverted"}
    </span>
  );
}
