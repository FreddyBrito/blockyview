import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useChainStore } from "../../store/useChainStore";
import { formatBlockNumber, formatAge, formatGasPercent } from "../../lib/formatters";
import { AddressBadge } from "../../components/shared/AddressBadge";
import type { Block, Transaction } from "viem";

const PAGE_SIZE = 25;

export function BlockList() {
  const blocks = useChainStore((s) => s.blocks);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => [...blocks].reverse(), [blocks]);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const pageBlocks = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  if (blocks.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Block Explorer</h2>
        <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <p className="text-sm text-[var(--color-text-secondary)]">No blocks yet. Make sure Anvil is running.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">Block Explorer</h2>

      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-text-secondary)]">
              <th className="p-3">Block #</th>
              <th className="p-3">Age</th>
              <th className="p-3">Txs</th>
              <th className="p-3">Gas Used / Limit</th>
              <th className="p-3">Miner</th>
            </tr>
          </thead>
          <tbody>
            {pageBlocks.map((block: Block) => {
              const txs = block.transactions as Transaction[];
              const gasPct = formatGasPercent(block.gasUsed, block.gasLimit);
              return (
                <tr
                  key={block.number!.toString()}
                  className="cursor-pointer border-b border-[var(--color-border)] hover:bg-[var(--color-surface-overlay)]"
                  onClick={() => navigate(`/blocks/${block.number!.toString()}`)}
                >
                  <td className="p-3 font-mono font-medium">{formatBlockNumber(block.number!)}</td>
                  <td className="p-3 text-[var(--color-text-secondary)]">{formatAge(block.timestamp!)}</td>
                  <td className="p-3 text-center">{txs.length}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--color-surface-overlay)]">
                        <div className="h-full rounded-full bg-[var(--color-accent)]" style={{ width: `${gasPct}%` }} />
                      </div>
                      <span className="text-xs text-[var(--color-text-secondary)]">{gasPct}%</span>
                    </div>
                  </td>
                  <td className="p-3"><AddressBadge address={block.miner} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded bg-[var(--color-accent)] px-3 py-1 text-sm font-medium text-white disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm text-[var(--color-text-secondary)]">
            Page {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="rounded bg-[var(--color-accent)] px-3 py-1 text-sm font-medium text-white disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
