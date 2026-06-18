import { formatEther, formatGwei, type Address, type Hash } from "viem";

export function truncateAddress(address: Address): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function truncateHash(hash: Hash): string {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

export function formatEth(value: bigint): string {
  const eth = Number(formatEther(value));
  if (eth === 0) return "0 ETH";
  if (eth < 0.001) return "< 0.001 ETH";
  return `${eth.toFixed(4)} ETH`;
}

export function formatGweiValue(value: bigint): string {
  return `${Number(formatGwei(value)).toFixed(2)} Gwei`;
}

export function formatBlockNumber(num: bigint): string {
  return `#${num.toString()}`;
}

export function formatAge(timestamp: bigint): string {
  const now = Math.floor(Date.now() / 1000);
  const ts = Number(timestamp);
  const diff = now - ts;

  if (diff < 0) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function formatTimestamp(timestamp: bigint): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleString();
}

export function formatGasPercent(used: bigint, limit: bigint): number {
  if (limit === 0n) return 0;
  return Number((used * 100n) / limit);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function useRelativeTime(timestamp: bigint): () => string {
  return () => formatAge(timestamp);
}
