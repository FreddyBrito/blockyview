import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useChainStore } from "../../store/useChainStore";

export function GasLineChart() {
  const gasHistory = useChainStore((s) => s.gasHistory);
  const data = gasHistory.slice(-20).map((p) => ({
    block: Number(p.blockNumber),
    gasPrice: Number(p.gasPrice) / 1e9,
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[var(--color-text-secondary)]">
        Waiting for blocks…
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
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
        <Line type="monotone" dataKey="gasPrice" stroke="var(--color-accent)" dot={false} name="Gas Price (Gwei)" />
      </LineChart>
    </ResponsiveContainer>
  );
}
