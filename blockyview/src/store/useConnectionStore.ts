import { create } from "zustand";
import type { ConnectionStatus, TransportMode } from "../types";

interface ConnectionState {
  status: ConnectionStatus;
  rpcUrl: string;
  transportMode: TransportMode;
  setStatus: (status: ConnectionStatus) => void;
  setRpcUrl: (url: string) => void;
  setTransportMode: (mode: TransportMode) => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  status: "disconnected",
  rpcUrl: "http://127.0.0.1:8545",
  transportMode: "ws",
  setStatus: (status) => set({ status }),
  setRpcUrl: (url) => set({ rpcUrl: url }),
  setTransportMode: (mode) => set({ transportMode: mode }),
}));
