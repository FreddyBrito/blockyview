import { useConnectionStore } from "../../store/useConnectionStore";

const STATUS_CONFIG = {
  "ws-connected": { label: "WebSocket", color: "bg-green-500" },
  polling: { label: "HTTP Polling", color: "bg-yellow-500" },
  reconnecting: { label: "Reconnecting", color: "bg-orange-500 animate-pulse" },
  disconnected: { label: "Disconnected", color: "bg-red-500" },
} as const;

export function ConnectionBadge() {
  const status = useConnectionStore((s) => s.status);
  const config = STATUS_CONFIG[status];

  return (
    <div className="flex items-center gap-2 text-xs" role="status" aria-label={`Connection status: ${config.label}`}>
      <span className={`h-2 w-2 rounded-full ${config.color}`} />
      <span className="text-[var(--color-text-secondary)]">{config.label}</span>
    </div>
  );
}
