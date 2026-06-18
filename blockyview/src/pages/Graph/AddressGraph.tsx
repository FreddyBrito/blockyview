import { useMemo, useState, useCallback, useRef, lazy, Suspense } from "react";
import { createPublicClient, http, type Address } from "viem";
import { hardhat } from "viem/chains";
import { useChainStore } from "../../store/useChainStore";
import { truncateAddress, formatEth, copyToClipboard } from "../../lib/formatters";
import { Copy, Check, X } from "lucide-react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ForceGraph2D = lazy(() => import("react-force-graph-2d")) as React.LazyExoticComponent<React.ComponentType<any>>;

interface GraphNodeData {
  id: string;
  address: Address;
  isContract: boolean;
  txCount: number;
  balance: bigint;
}

interface GraphLinkData {
  source: string;
  target: string;
  txCount: number;
  totalValue: bigint;
}

interface SelectedNode {
  id: string;
  address: Address;
  isContract: boolean;
  txCount: number;
  balance: bigint;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyNode = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyLink = Record<string, any>;

export function AddressGraph() {
  const transactions = useChainStore((s) => s.transactions);
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [copied, setCopied] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fgRef = useRef<any>(null);

  const graphData = useMemo(() => {
    const nodeMap = new Map<string, GraphNodeData>();
    const edgeMap = new Map<string, GraphLinkData>();

    for (const tx of transactions) {
      const from = tx.from;
      const to = tx.to ?? ("0x0000000000000000000000000000000000000000" as Address);

      const fromNode = nodeMap.get(from);
      if (fromNode) {
        fromNode.txCount++;
      } else {
        nodeMap.set(from, { id: from, address: from, isContract: false, txCount: 1, balance: 0n });
      }

      const toNode = nodeMap.get(to);
      if (toNode) {
        toNode.txCount++;
      } else {
        nodeMap.set(to, { id: to, address: to, isContract: false, txCount: 1, balance: 0n });
      }

      const edgeKey = `${from}->${to}`;
      const existing = edgeMap.get(edgeKey);
      if (existing) {
        existing.txCount++;
        existing.totalValue += tx.value;
      } else {
        edgeMap.set(edgeKey, { source: from, target: to, txCount: 1, totalValue: tx.value });
      }
    }

    return {
      nodes: Array.from(nodeMap.values()),
      links: Array.from(edgeMap.values()),
    };
  }, [transactions]);

  const handleNodeClick = useCallback(
    async (node: AnyNode) => {
      let balance = 0n;
      const addr = node.address as Address;
      try {
        const client = createPublicClient({ chain: hardhat, transport: http() });
        balance = await client.getBalance({ address: addr });
      } catch {
        // ignore
      }
      setSelectedNode({
        id: node.id,
        address: addr,
        isContract: node.isContract ?? false,
        txCount: node.txCount ?? 0,
        balance,
      });
    },
    [],
  );

  const handleCopy = useCallback(async () => {
    if (!selectedNode) return;
    await copyToClipboard(selectedNode.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [selectedNode]);

  const nodeColorFn = (node: AnyNode): string =>
    node.isContract ? "#f97316" : "#3b82f6";

  const nodeValFn = (node: AnyNode): number =>
    Math.max(3, Math.sqrt((node.txCount as number) ?? 1) * 3);

  const nodeLabelFn = (node: AnyNode): string =>
    truncateAddress(node.address as Address);

  const linkWidthFn = (link: AnyLink): number =>
    Math.max(1, Math.sqrt((link.txCount as number) ?? 1));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Address Relationship Graph</h2>
        <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
          <span>{graphData.nodes.length} nodes</span>
          <span>·</span>
          <span>{graphData.links.length} edges</span>
          <button
            onClick={() => fgRef.current?.zoom(1.5, 400)}
            className="rounded bg-[var(--color-accent)] px-2 py-1 text-xs text-white hover:bg-[var(--color-accent-hover)]"
          >
            Center Graph
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] overflow-hidden">
          {graphData.nodes.length === 0 ? (
            <div className="flex h-96 items-center justify-center text-sm text-[var(--color-text-secondary)]">
              No address data yet. Transactions will appear as nodes here.
            </div>
          ) : (
            <Suspense fallback={<div className="flex h-96 items-center justify-center text-sm text-[var(--color-text-secondary)]">Loading graph…</div>}>
              <ForceGraph2D
                ref={fgRef}
                graphData={graphData}
                nodeColor={nodeColorFn}
                nodeVal={nodeValFn}
                nodeLabel={nodeLabelFn}
                linkWidth={linkWidthFn}
                linkColor={() => "rgba(148,163,184,0.3)"}
                onNodeClick={handleNodeClick}
                width={800}
                height={600}
                backgroundColor="var(--color-surface)"
                d3VelocityDecay={0.3}
              />
            </Suspense>
          )}
        </div>

        {selectedNode && (
          <div className="w-72 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Node Details</h3>
              <button
                onClick={() => setSelectedNode(null)}
                aria-label="Close info panel"
                className="rounded p-1 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="flex flex-col gap-3 text-sm">
              <div>
                <dt className="text-xs text-[var(--color-text-secondary)]">Address</dt>
                <dd className="flex items-center gap-1 font-mono text-xs break-all">
                  {selectedNode.address}
                  <button onClick={handleCopy} aria-label="Copy address" className="shrink-0 rounded p-0.5 hover:bg-[var(--color-surface-overlay)]">
                    {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-secondary)]">Is Contract</dt>
                <dd>{selectedNode.isContract ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-secondary)]">ETH Balance</dt>
                <dd>{formatEth(selectedNode.balance)}</dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-text-secondary)]">Txs in Memory</dt>
                <dd>{selectedNode.txCount}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 text-xs text-[var(--color-text-secondary)]">
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-blue-500" /> EOA
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full bg-orange-500" /> Contract
        </span>
      </div>
    </div>
  );
}
