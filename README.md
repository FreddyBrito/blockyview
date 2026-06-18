# BlockyView

A real-time, read-only blockchain transaction visualizer for local Anvil nodes (Foundry).

BlockyView connects to your local Anvil instance via WebSocket (with automatic HTTP polling fallback), ingests blocks and transactions in real time, and presents them through five interactive views — Dashboard, Block Explorer, Transaction Table, Address Relationship Graph, and Gas Metrics.

![License](https://img.shields.io/badge/license-BSL--1.1-blue)

## Features

- **Real-time connection** — WebSocket primary with automatic HTTP polling fallback and exponential backoff reconnect
- **Dashboard** — Stat cards (latest block, tx count, avg gas, pending txs), gas price line chart, live transaction table
- **Block Explorer** — Paginated block list with gas usage progress bars, full block detail view
- **Transaction Table** — TanStack Table with sorting, filtering (from/to/status), global search, ABI-decoded function names
- **Transaction Detail** — Full raw fields, decoded function calls and event logs when ABI is loaded
- **Address Relationship Graph** — Force-directed graph (react-force-graph-2d) showing EOA/contract nodes and tx flow
- **Gas Metrics** — Three Recharts panels: base fee + gas price, gas used vs limit, cumulative tx count
- **ABI Manager** — Add/remove contract ABIs for automatic function and event decoding
- **Dark/Light Mode** — Theme toggle persisted in localStorage, respects system preference
- **Responsive** — Sidebar collapses on smaller screens, fully accessible markup

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript (Vite, strict mode) |
| Blockchain | viem v2.x (createPublicClient, webSocket + http transports) |
| State | Zustand (in-memory, no persistence except theme) |
| Styling | Tailwind CSS v3 (darkMode: `class`) |
| Tables | TanStack Table v8 |
| Charts | Recharts |
| Graph | react-force-graph-2d |
| Icons | Lucide React |
| Routing | React Router v6 |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) ≥ 18
- [Foundry](https://book.getfoundry.sh/) (for Anvil)

### Install & Run

```bash
cd blockyview
npm install
npm run dev
```

In a separate terminal, start Anvil:

```bash
anvil
```

Open [http://localhost:5173](http://localhost:5173) — the app auto-connects to `http://127.0.0.1:8545`.

### Build

```bash
npm run build
```

Produces a `dist/` directory ready for static hosting.

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| RPC URL | `http://127.0.0.1:8545` | Configurable from the Header input |
| Transport | WebSocket → HTTP fallback | Automatic with reconnect |
| Max blocks | 500 | Sliding window in memory |
| Max transactions | 5,000 | Sliding window in memory |
| Gas history | 200 points | One per block |

## ABI Decoding

1. Open the **ABI Manager** from the sidebar
2. Paste a contract address and its JSON ABI
3. Transactions to that address are automatically decoded (function name in tables, full args in detail view)
4. Event logs are decoded when viewing transaction details

## Project Structure

```
blockyview/
├── src/
│   ├── main.tsx                  # Entry point, theme init
│   ├── App.tsx                   # Router, layout, error boundaries
│   ├── store/                    # Zustand stores (chain, connection, ABI)
│   ├── lib/                      # Client factory, watcher, decoder, formatters
│   ├── components/
│   │   ├── layout/               # Header, Sidebar, ConnectionBadge
│   │   ├── shared/               # AddressBadge, HashBadge, StatusBadge, AbiPanel
│   │   └── charts/               # GasLineChart, BlockBarChart, TxAreaChart
│   ├── pages/                    # Dashboard, Blocks, Transactions, Graph, Metrics
│   └── types/                    # Shared TypeScript types
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## License

This project uses the **Business Source License 1.1 (BSL 1.1)** — see [LICENSE](./LICENSE) for full terms.

| Use Case | License |
|----------|---------|
| Personal / hobby | Free |
| Educational | Free |
| Open-source projects | Free |
| Small business (< 10 employees) | Free |
| SaaS / hosted service | Paid commercial license |
| Competitive products | Paid commercial license |
| Enterprise (> 10 employees) | Paid commercial license |

**After 2030**, the license automatically converts to **Apache 2.0** — fully open source with no restrictions.

To obtain a commercial license, contact: **freddybrito1@gmail.com**

## Author

**Freddy Brito** — [freddybrito1](https://gitlab.com/freddybrito1)
