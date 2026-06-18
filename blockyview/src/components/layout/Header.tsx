import { useState, useEffect, type FormEvent } from "react";
import { Sun, Moon, Search, Hexagon } from "lucide-react";
import { ConnectionBadge } from "./ConnectionBadge";
import { useConnectionStore } from "../../store/useConnectionStore";
import { startWatching, stopWatching } from "../../lib/watcher";

interface HeaderProps {
  onOpenAbi?: () => void;
}

export function Header({ onOpenAbi: _onOpenAbi }: HeaderProps) {
  const rpcUrl = useConnectionStore((s) => s.rpcUrl);
  const setRpcUrl = useConnectionStore((s) => s.setRpcUrl);
  const [inputUrl, setInputUrl] = useState(rpcUrl);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    setInputUrl(rpcUrl);
  }, [rpcUrl]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const handleUrlSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (inputUrl === rpcUrl) return;
    stopWatching();
    setRpcUrl(inputUrl);
    startWatching(inputUrl);
  };

  return (
    <header className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-3" role="banner">
      <div className="flex items-center gap-3">
        <Hexagon className="h-6 w-6 text-[var(--color-accent)]" aria-hidden="true" />
        <h1 className="text-lg font-bold tracking-tight">BlockyView</h1>
        <ConnectionBadge />
      </div>

      <div className="flex items-center gap-3">
        <form onSubmit={handleUrlSubmit} className="flex items-center gap-2">
          <label htmlFor="rpc-url" className="sr-only">RPC URL</label>
          <input
            id="rpc-url"
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="http://127.0.0.1:8545"
            className="w-64 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />
          <button
            type="submit"
            aria-label="Connect to RPC"
            className="rounded bg-[var(--color-accent)] px-2 py-1 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <button
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded p-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-overlay)]"
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </header>
  );
}
