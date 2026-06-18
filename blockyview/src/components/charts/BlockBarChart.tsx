import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useChainStore } from "../../store/useChainStore";

export function BlockBarChart() {
  const gasHistory = useChainStore((s) => s.gasHistory);
  const data = gasHistory.slice(-50).map((p) => ({
    block: Number(p.blockNumber),
    gasUsed: Number(p.gasUsed),
    gasLimit: Number(p.gasLimit),
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-[var(--color-text-secondary)]">
        Waiting for blocks…
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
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
        <Legend />
        <Bar dataKey="gasUsed" fill="var(--color-accent)" name="Gas Used" />
        <Bar dataKey="gasLimit" fill="var(--color-text-secondary)" name="Gas Limit" opacity={0.4} />
      </BarChart>
    </ResponsiveContainer>
  );
}
