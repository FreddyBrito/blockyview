import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import type { Address } from "viem";
import { truncateAddress, copyToClipboard } from "../../lib/formatters";

interface AddressBadgeProps {
  address: Address;
  className?: string;
}

export function AddressBadge({ address, className = "" }: AddressBadgeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(address);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [address]);

  return (
    <span className={`inline-flex items-center gap-1 font-mono text-sm ${className}`}>
      <span title={address}>{truncateAddress(address)}</span>
      <button
        onClick={handleCopy}
        aria-label={`Copy address ${truncateAddress(address)}`}
        className="rounded p-0.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]"
      >
        {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      </button>
    </span>
  );
}
