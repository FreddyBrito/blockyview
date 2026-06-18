import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import type { Hash } from "viem";
import { truncateHash, copyToClipboard } from "../../lib/formatters";

interface HashBadgeProps {
  hash: Hash;
  className?: string;
  link?: boolean;
}

export function HashBadge({ hash, className = "", link }: HashBadgeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyToClipboard(hash);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [hash]);

  return (
    <span className={`inline-flex items-center gap-1 font-mono text-sm ${className}`}>
      {link ? (
        <span title={hash} className="cursor-pointer text-[var(--color-accent)] hover:underline">
          {truncateHash(hash)}
        </span>
      ) : (
        <span title={hash}>{truncateHash(hash)}</span>
      )}
      <button
        onClick={handleCopy}
        aria-label={`Copy hash ${truncateHash(hash)}`}
        className="rounded p-0.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]"
      >
        {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      </button>
    </span>
  );
}
