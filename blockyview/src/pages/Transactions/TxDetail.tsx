import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useChainStore } from "../../store/useChainStore";
import { useAbiStore } from "../../store/useAbiStore";
import { formatEth, formatGweiValue, formatAge, formatBlockNumber } from "../../lib/formatters";
import { decodeTxCall } from "../../lib/decoder";
import { AddressBadge } from "../../components/shared/AddressBadge";
import { HashBadge } from "../../components/shared/HashBadge";
import { StatusBadge } from "../../components/shared/StatusBadge";

export function TxDetail() {
  const { hash } = useParams<{ hash: string }>();
  const transactions = useChainStore((s) => s.transactions);
  const abis = useAbiStore((s) => s.abis);
  const blocks = useChainStore((s) => s.blocks);
  const navigate = useNavigate();

  const tx = useMemo(() => {
    if (!hash) return undefined;
    return transactions.find((t) => t.hash === hash);
  }, [transactions, hash]);

  const block = useMemo(() => {
    if (!tx?.blockNumber) return undefined;
    return blocks.find((b) => b.number === tx.blockNumber);
  }, [blocks, tx]);

  if (!tx) {
    return (
      <div className="flex flex-col gap-4">
        <button onClick={() => navigate("/transactions")} className="flex items-center gap-1 text-sm text-[var(--color-accent)] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to transactions
        </button>
        <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <p className="text-sm text-[var(--color-text-secondary)]">Transaction not found in memory.</p>
        </div>
      </div>
    );
  }

  const decoded = useMemo(() => {
    if (!tx.to) return null;
    const stored = abis.get(tx.to);
    if (!stored) return null;
    return decodeTxCall(tx, stored.abi);
  }, [tx, abis]);

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate("/transactions")} className="flex items-center gap-1 text-sm text-[var(--color-accent)] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to transactions
      </button>

      <h2 className="text-2xl font-bold">Transaction Detail</h2>

      {/* Basic Info */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-secondary)]">Transaction Info</h3>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <Row label="Hash" value={<HashBadge hash={tx.hash} />} />
          <Row label="Block" value={tx.blockNumber ? formatBlockNumber(tx.blockNumber) : "pending"} />
          <Row label="From" value={<AddressBadge address={tx.from} />} />
          <Row label="To" value={tx.to ? <AddressBadge address={tx.to} /> : <span className="italic text-[var(--color-text-secondary)]">contract creation</span>} />
          <Row label="Value" value={formatEth(tx.value)} />
          <Row label="Gas Price" value={formatGweiValue(tx.gasPrice ?? 0n)} />
          <Row label="Gas Limit" value={tx.gas?.toString() ?? "—"} />
          <Row label="Nonce" value={tx.nonce.toString()} />
          <Row label="Input" value={<span className="break-all font-mono text-xs">{tx.input}</span>} />
          <Row label="Age" value={block?.timestamp ? formatAge(block.timestamp) : "—"} />
        </dl>
      </div>

      {/* Decoded Function */}
      {decoded && (
        <div className="rounded-lg border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/5 p-4">
          <h3 className="mb-3 text-sm font-semibold text-[var(--color-accent)]">
            Decoded: {decoded.functionName}()
          </h3>
          <dl className="flex flex-col gap-1 text-sm">
            {Object.entries(decoded.args).map(([key, val]) => (
              <div key={key} className="flex gap-2">
                <dt className="w-32 shrink-0 font-medium text-[var(--color-text-secondary)]">{key}</dt>
                <dd className="break-all font-mono">{String(val)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Raw Input */}
      {!decoded && tx.input !== "0x" && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
          <h3 className="mb-2 text-sm font-semibold text-[var(--color-text-secondary)]">Raw Input Data</h3>
          <pre className="overflow-x-auto break-all rounded bg-[var(--color-surface)] p-3 font-mono text-xs">
            {tx.input}
          </pre>
        </div>
      )}

      {/* Status */}
      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-2 text-sm font-semibold text-[var(--color-text-secondary)]">Status</h3>
        <StatusBadge success />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-[var(--color-text-secondary)]">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
