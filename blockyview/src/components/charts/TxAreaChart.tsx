import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useChainStore } from "../../store/useChainStore";

export function TxAreaChart() {
  const gasHistory = useChainStore((s) => s.gasHistory);
  let cumulative = 0;
  const data = gasHistory.map((p) => {
    cumulative += p.txCount;
    return {
      block: Number(p.blockNumber),
      txCount: cumulative,
    };
  });

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[var(--color-text-secondary)]">
        Waiting for blocks…
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <XAxis dataKey="block" tick={{ fontSize: 10 }} />
        <YAxis tick={{ fontSize: 10 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--color-surface-raised)",
            border: "1px solid var(--color-border)",
            borderRadius: 6,
            fontSize: 12,
          }}
        />
        <Area type="monotone" dataKey="txCount" stroke="var(--color-accent)" fill="var(--color-accent)" fillOpacity={0.2} name="Cumulative Txs" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
