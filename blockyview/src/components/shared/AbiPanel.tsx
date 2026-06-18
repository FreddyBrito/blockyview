import { useState, type FormEvent } from "react";
import { X, Trash2, FileCode } from "lucide-react";
import type { Abi, Address } from "viem";
import { useAbiStore } from "../../store/useAbiStore";
import { truncateAddress } from "../../lib/formatters";

interface AbiPanelProps {
  open: boolean;
  onClose: () => void;
}

export function AbiPanel({ open, onClose }: AbiPanelProps) {
  const abis = useAbiStore((s) => s.abis);
  const addAbi = useAbiStore((s) => s.addAbi);
  const removeAbi = useAbiStore((s) => s.removeAbi);
  const [address, setAddress] = useState("");
  const [abiText, setAbiText] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!address.match(/^0x[0-9a-fA-F]{40}$/)) {
      setError("Invalid Ethereum address");
      return;
    }

    try {
      const parsed = JSON.parse(abiText) as Abi;
      if (!Array.isArray(parsed)) {
        setError("ABI must be a JSON array");
        return;
      }
      addAbi(address as Address, parsed);
      setAddress("");
      setAbiText("");
    } catch {
      setError("Invalid JSON — please paste a valid ABI");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative flex w-96 flex-col bg-[var(--color-surface-raised)] shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
          <h2 className="text-lg font-bold">ABI Manager</h2>
          <button onClick={onClose} aria-label="Close ABI panel" className="rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="border-b border-[var(--color-border)] p-4">
          <label className="mb-1 block text-xs font-medium text-[var(--color-text-secondary)]">Contract Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x..."
            className="mb-3 w-full rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-sm font-mono text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />
          <label className="mb-1 block text-xs font-medium text-[var(--color-text-secondary)]">ABI (JSON)</label>
          <textarea
            value={abiText}
            onChange={(e) => setAbiText(e.target.value)}
            rows={6}
            placeholder='[{"type":"function",...}]'
            className="mb-3 w-full rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-xs font-mono text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />
          {error && <p className="mb-2 text-xs text-red-500">{error}</p>}
          <button
            type="submit"
            className="w-full rounded bg-[var(--color-accent)] px-3 py-2 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            Add ABI
          </button>
        </form>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">
            Loaded ABIs ({abis.size})
          </p>
          {abis.size === 0 ? (
            <p className="text-sm text-[var(--color-text-secondary)]">No ABIs loaded yet.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {Array.from(abis.entries()).map(([addr, stored]) => (
                <li key={addr} className="flex items-center justify-between rounded border border-[var(--color-border)] p-3">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-4 w-4 text-[var(--color-accent)]" />
                    <div>
                      <p className="font-mono text-xs" title={addr}>{truncateAddress(addr)}</p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {stored.functionCount} functions · {stored.eventCount} events
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeAbi(addr)}
                    aria-label={`Remove ABI for ${truncateAddress(addr)}`}
                    className="rounded p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
