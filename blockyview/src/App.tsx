import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect, useState, type ReactNode } from "react";
import { Header } from "./components/layout/Header";
import { Sidebar } from "./components/layout/Sidebar";
import { AbiPanel } from "./components/shared/AbiPanel";
import Dashboard from "./pages/Dashboard";
import { BlockList } from "./pages/Blocks/BlockList";
import { BlockDetail } from "./pages/Blocks/BlockDetail";
import { TxTable } from "./pages/Transactions/TxTable";
import { TxDetail } from "./pages/Transactions/TxDetail";
import { AddressGraph } from "./pages/Graph/AddressGraph";
import { GasMetrics } from "./pages/Metrics/GasMetrics";
import { useConnectionStore } from "./store/useConnectionStore";
import { startWatching, stopWatching } from "./lib/watcher";

class ErrorBoundary extends React.Component<
  { children: ReactNode },
  { hasError: boolean; error: string }
> {
  state = { hasError: false, error: "" };

  static getDerivedStateFromError(err: Error) {
    return { hasError: true, error: err.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center p-8">
          <div className="rounded-lg border border-red-300 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-950">
            <p className="text-lg font-semibold text-red-700 dark:text-red-300">Something went wrong</p>
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">{this.state.error}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const rpcUrl = useConnectionStore((s) => s.rpcUrl);
  const [abiOpen, setAbiOpen] = useState(false);

  useEffect(() => {
    startWatching(rpcUrl);
    return () => stopWatching();
  }, [rpcUrl]);

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <div className="flex h-screen flex-col overflow-hidden">
          <Header onOpenAbi={() => setAbiOpen(true)} />
          <div className="flex flex-1 overflow-hidden">
            <Sidebar onOpenAbi={() => setAbiOpen(true)} />
            <main className="flex-1 overflow-y-auto p-4">
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/blocks" element={<BlockList />} />
                  <Route path="/blocks/:number" element={<BlockDetail />} />
                  <Route path="/transactions" element={<TxTable />} />
                  <Route path="/transactions/:hash" element={<TxDetail />} />
                  <Route path="/graph" element={<AddressGraph />} />
                  <Route path="/metrics" element={<GasMetrics />} />
                </Routes>
              </ErrorBoundary>
            </main>
          </div>
        </div>
        <AbiPanel open={abiOpen} onClose={() => setAbiOpen(false)} />
      </ErrorBoundary>
    </BrowserRouter>
  );
}
