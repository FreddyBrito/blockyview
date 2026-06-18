import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type Row,
} from "@tanstack/react-table";
import { useChainStore } from "../../store/useChainStore";
import { useAbiStore } from "../../store/useAbiStore";
import { formatEth, formatGweiValue, formatAge, formatBlockNumber } from "../../lib/formatters";
import { tryDecodeFunctionName } from "../../lib/decoder";
import { AddressBadge } from "../../components/shared/AddressBadge";
import { HashBadge } from "../../components/shared/HashBadge";
import { StatusBadge } from "../../components/shared/StatusBadge";
import { Search } from "lucide-react";
import type { Transaction } from "viem";

export function TxTable() {
  const transactions = useChainStore((s) => s.transactions);
  const abis = useAbiStore((s) => s.abis);
  const navigate = useNavigate();

  const [fromFilter, setFromFilter] = useState("");
  const [toFilter, setToFilter] = useState("");
  const [statusFilter] = useState<"all" | "success" | "reverted">("all");
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([{ id: "blockNumber", desc: true }]);

  const data = useMemo(() => [...transactions].reverse(), [transactions]);

  const filtered = useMemo(() => {
    let result = data;
    if (fromFilter) {
      const f = fromFilter.toLowerCase();
      result = result.filter((tx) => tx.from.toLowerCase().includes(f));
    }
    if (toFilter) {
      const f = toFilter.toLowerCase();
      result = result.filter((tx) => tx.to?.toLowerCase().includes(f));
    }
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.hash.toLowerCase().includes(s) ||
          tx.from.toLowerCase().includes(s) ||
          tx.to?.toLowerCase().includes(s) ||
          tx.blockNumber?.toString() === s,
      );
    }
    if (statusFilter !== "all") {
      // all transactions in memory are from mined blocks (success)
      if (statusFilter === "reverted") {
        result = [];
      }
    }
    return result;
  }, [data, fromFilter, toFilter, search, statusFilter]);

  const columns = useMemo<ColumnDef<Transaction, unknown>[]>(
    () => [
      {
        id: "hash",
        header: "Hash",
        accessorFn: (row: Transaction) => row.hash,
        cell: ({ row }: { row: Row<Transaction> }) => <HashBadge hash={row.original.hash} link />,
      },
      {
        id: "blockNumber",
        header: "Block",
        accessorFn: (row: Transaction) => Number(row.blockNumber ?? 0n),
        cell: ({ row }: { row: Row<Transaction> }) => (
          <span className="font-mono text-xs">{formatBlockNumber(row.original.blockNumber!)}</span>
        ),
      },
      {
        id: "from",
        header: "From",
        accessorFn: (row: Transaction) => row.from,
        cell: ({ row }: { row: Row<Transaction> }) => <AddressBadge address={row.original.from} />,
      },
      {
        id: "to",
        header: "To",
        accessorFn: (row: Transaction) => row.to ?? "",
        cell: ({ row }: { row: Row<Transaction> }) =>
          row.original.to ? (
            <AddressBadge address={row.original.to} />
          ) : (
            <span className="text-xs italic text-[var(--color-text-secondary)]">contract</span>
          ),
      },
      {
        id: "value",
        header: "Value",
        accessorFn: (row: Transaction) => Number(row.value),
        cell: ({ row }: { row: Row<Transaction> }) => formatEth(row.original.value),
      },
      {
        id: "gasPrice",
        header: "Gas Price",
        accessorFn: (row: Transaction) => Number(row.gasPrice ?? 0n),
        cell: ({ row }: { row: Row<Transaction> }) => formatGweiValue(row.original.gasPrice ?? 0n),
      },
      {
        id: "decoded",
        header: "Function",
        accessorFn: (row: Transaction) => {
          if (!row.to) return "";
          const stored = abis.get(row.to);
          if (!stored || !row.input || row.input === "0x") return "";
          return tryDecodeFunctionName(row.input, stored.abi) ?? "";
        },
        cell: ({ row }: { row: Row<Transaction> }) => {
          const tx = row.original;
          if (!tx.to) return null;
          const stored = abis.get(tx.to);
          if (!stored || !tx.input || tx.input === "0x") return null;
          const name = tryDecodeFunctionName(tx.input, stored.abi);
          if (!name) return null;
          return (
            <span className="rounded bg-[var(--color-surface-overlay)] px-1.5 py-0.5 text-xs font-medium text-[var(--color-accent)]">
              {name}()
            </span>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        accessorFn: () => true,
        cell: () => <StatusBadge success />,
      },
      {
        id: "age",
        header: "Age",
        accessorFn: (row: Transaction) => Number(row.blockNumber ?? 0n),
        cell: ({ row }: { row: Row<Transaction> }) => {
          const blockNum = row.original.blockNumber;
          if (!blockNum) return "—";
          return <AgeCell blockNumber={blockNum} />;
        },
      },
    ],
    [abis],
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">Transactions</h2>
        <div className="flex h-64 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
          <p className="text-sm text-[var(--color-text-secondary)]">No transactions yet. Make sure Anvil is running and sending transactions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">Transactions</h2>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hash, block, address…"
            className="w-64 rounded border border-[var(--color-border)] bg-[var(--color-surface)] pl-8 pr-2 py-1.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />
        </div>
        <input
          type="text"
          value={fromFilter}
          onChange={(e) => setFromFilter(e.target.value)}
          placeholder="Filter from address…"
          className="w-48 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        />
        <input
          type="text"
          value={toFilter}
          onChange={(e) => setToFilter(e.target.value)}
          placeholder="Filter to address…"
          className="w-48 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        />
        <select
          value={statusFilter}
          onChange={() => { /* readonly */ }}
          className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1.5 text-sm text-[var(--color-text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        >
          <option value="all">All Status</option>
          <option value="success">Success</option>
          <option value="reverted">Reverted</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)]">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-text-secondary)]">
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="cursor-pointer select-none p-3 hover:bg-[var(--color-surface-overlay)]"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {{ asc: " ▲", desc: " ▼" }[header.column.getIsSorted() as string] ?? ""}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="cursor-pointer border-b border-[var(--color-border)] hover:bg-[var(--color-surface-overlay)]"
                onClick={() => navigate(`/transactions/${row.original.hash}`)}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="p-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AgeCell({ blockNumber }: { blockNumber: bigint }) {
  const blocks = useChainStore((s) => s.blocks);
  const block = blocks.find((b) => b.number === blockNumber);
  if (!block?.timestamp) return "—";
  return <span className="text-xs text-[var(--color-text-secondary)]">{formatAge(block.timestamp)}</span>;
}
