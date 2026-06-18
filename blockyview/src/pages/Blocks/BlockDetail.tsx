import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useChainStore } from "../../store/useChainStore";
import { formatBlockNumber, formatAge, formatTimestamp, formatGasPercent, formatEth } from "../../lib/formatters";
import { AddressBadge } from "../../components/shared/AddressBadge";
import { HashBadge } from "../../components/shared/HashBadge";
import type { Transaction } from "viem";

export function BlockDetail() {
  const { number } = useParams<{ number: string }>();
  const blocks = useChainStore((s) => s.blocks);
  const navigate = useNavigate();

  const block = useMemo(() => {
    if (!number) return undefined;
    const bn = BigInt(number);
    return blocks.find((b) => b.number === bn);
  }, [blocks, number]);

  if (!block) {
    return (
      <div className="flex flex-col gap-4">
        <button onClick={() => navigate("/blocks")} className="flex items-center gap-1 text-sm text-[var(--color-accent)] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to blocks
        </button>
        <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <p className="text-sm text-[var(--color-text-secondary)]">Block not found in memory.</p>
        </div>
      </div>
    );
  }

  const txs = block.transactions as Transaction[];
  const gasPct = formatGasPercent(block.gasUsed, block.gasLimit);

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate("/blocks")} className="flex items-center gap-1 text-sm text-[var(--color-accent)] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to blocks
      </button>

      <h2 className="text-2xl font-bold">{formatBlockNumber(block.number!)}</h2>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-secondary)]">Block Metadata</h3>
        <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          <Row label="Number" value={formatBlockNumber(block.number!)} />
          <Row label="Timestamp" value={formatTimestamp(block.timestamp!)} />
          <Row label="Age" value={formatAge(block.timestamp!)} />
          <Row label="Gas Used" value={`${block.gasUsed.toString()} (${gasPct}%)`} />
          <Row label="Gas Limit" value={block.gasLimit.toString()} />
          <Row label="Base Fee" value={block.baseFeePerGas?.toString() ?? "—"} />
          <Row label="Miner" value={<AddressBadge address={block.miner} />} />
          <Row label="Hash" value={<HashBadge hash={block.hash!} />} />
          <Row label="Parent Hash" value={<HashBadge hash={block.parentHash} />} />
          <Row label="State Root" value={<HashBadge hash={block.stateRoot} />} />
        </dl>
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-secondary)]">
          Transactions ({txs.length})
        </h3>
        {txs.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)]">No transactions in this block.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-text-secondary)]">
                  <th className="pb-2 pr-4">Hash</th>
                  <th className="pb-2 pr-4">From</th>
                  <th className="pb-2 pr-4">To</th>
                  <th className="pb-2">Value</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((tx) => (
                  <tr
                    key={tx.hash}
                    className="cursor-pointer border-b border-[var(--color-border)] hover:bg-[var(--color-surface-overlay)]"
                    onClick={() => navigate(`/transactions/${tx.hash}`)}
                  >
                    <td className="py-2 pr-4"><HashBadge hash={tx.hash} link /></td>
                    <td className="py-2 pr-4"><AddressBadge address={tx.from} /></td>
                    <td className="py-2 pr-4">{tx.to ? <AddressBadge address={tx.to} /> : <span className="text-xs italic text-[var(--color-text-secondary)]">contract</span>}</td>
                    <td className="py-2">{formatEth(tx.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <dt className="w-28 shrink-0 text-[var(--color-text-secondary)]">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}
