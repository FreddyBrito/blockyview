import { useChainStore } from "../../store/useChainStore";
import { GasLineChart } from "../../components/charts/GasLineChart";
import { BlockBarChart } from "../../components/charts/BlockBarChart";
import { TxAreaChart } from "../../components/charts/TxAreaChart";

export function GasMetrics() {
  const gasHistory = useChainStore((s) => s.gasHistory);

  if (gasHistory.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Gas Metrics</h2>
        <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <p className="text-sm text-[var(--color-text-secondary)]">No gas data yet. Waiting for blocks from Anvil…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold">Gas Metrics</h2>

      <ChartPanel title="Base Fee & Gas Price Per Block (last 200)">
        <GasLineChart />
      </ChartPanel>

      <ChartPanel title="Gas Used vs Gas Limit (last 50 blocks)">
        <BlockBarChart />
      </ChartPanel>

      <ChartPanel title="Cumulative Transaction Count Over Time">
        <TxAreaChart />
      </ChartPanel>
    </div>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
      <h3 className="mb-2 text-sm font-semibold text-[var(--color-text-secondary)]">{title}</h3>
      {children}
    </div>
  );
}
