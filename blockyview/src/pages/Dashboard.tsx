import { useMemo } from "react";
import { Blocks, ArrowLeftRight, Fuel, Clock } from "lucide-react";
import { useChainStore } from "../store/useChainStore";
import { formatBlockNumber, formatGweiValue, formatEth } from "../lib/formatters";
import { AddressBadge } from "../components/shared/AddressBadge";
import { HashBadge } from "../components/shared/HashBadge";
import { StatusBadge } from "../components/shared/StatusBadge";
import { GasLineChart } from "../components/charts/GasLineChart";
import { useNavigate } from "react-router-dom";
import type { Transaction } from "viem";

export default function Dashboard() {
  const blocks = useChainStore((s) => s.blocks);
  const transactions = useChainStore((s) => s.transactions);
  const gasHistory = useChainStore((s) => s.gasHistory);
  const pendingTxCount = useChainStore((s) => s.pendingTxCount);
  const navigate = useNavigate();

  const latestBlock = blocks[blocks.length - 1];

  const avgGasPrice = useMemo(() => {
    const recent = gasHistory.slice(-10);
    if (recent.length === 0) return null;
    const total = recent.reduce(
      (sum: bigint, p: { gasPrice: bigint }) => sum + p.gasPrice,
      0n,
    );
    return total / BigInt(recent.length);
  }, [gasHistory]);

  const recentTxs = useMemo(() => {
    return transactions.slice(-10).reverse();
  }, [transactions]);

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">Dashboard</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Blocks className="h-5 w-5" />}
          label="Latest Block"
          value={latestBlock ? formatBlockNumber(latestBlock.number!) : "—"}
        />
        <StatCard
          icon={<ArrowLeftRight className="h-5 w-5" />}
          label="Total Txs (in memory)"
          value={transactions.length.toLocaleString()}
        />
        <StatCard
          icon={<Fuel className="h-5 w-5" />}
          label="Avg Gas (last 10)"
          value={avgGasPrice !== null ? formatGweiValue(avgGasPrice) : "—"}
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          label="Pending Txs"
          value={pendingTxCount.toString()}
        />
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-2 text-sm font-semibold text-[var(--color-text-secondary)]">Gas Price Per Block (last 20)</h3>
        <GasLineChart />
      </div>

      <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
        <h3 className="mb-3 text-sm font-semibold text-[var(--color-text-secondary)]">Live Transactions (last 10)</h3>
        {recentTxs.length === 0 ? (
          <EmptyState message="No transactions yet. Make sure Anvil is running and sending transactions." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-text-secondary)]">
                  <th className="pb-2 pr-4">Hash</th>
                  <th className="pb-2 pr-4">Block</th>
                  <th className="pb-2 pr-4">From</th>
                  <th className="pb-2 pr-4">To</th>
                  <th className="pb-2 pr-4">Value</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTxs.map((tx: Transaction) => (
                  <tr
                    key={tx.hash}
                    className="cursor-pointer border-b border-[var(--color-border)] hover:bg-[var(--color-surface-overlay)]"
                    onClick={() => navigate(`/transactions/${tx.hash}`)}
                  >
                    <td className="py-2 pr-4"><HashBadge hash={tx.hash} link /></td>
                    <td className="py-2 pr-4 font-mono text-xs">#{tx.blockNumber?.toString()}</td>
                    <td className="py-2 pr-4"><AddressBadge address={tx.from} /></td>
                    <td className="py-2 pr-4">{tx.to ? <AddressBadge address={tx.to} /> : <span className="text-xs text-[var(--color-text-secondary)]">contract</span>}</td>
                    <td className="py-2 pr-4">{formatEth(tx.value)}</td>
                    <td className="py-2"><StatusBadge success /></td>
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

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
      <div className="mb-2 flex items-center gap-2 text-[var(--color-text-secondary)]">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-32 items-center justify-center">
      <p className="text-sm text-[var(--color-text-secondary)]">{message}</p>
    </div>
  );
}
