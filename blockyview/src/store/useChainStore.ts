import { create } from "zustand";
import type { Block, Transaction } from "viem";
import type { GasHistoryPoint } from "../types";

interface ChainState {
  blocks: Block[];
  transactions: Transaction[];
  gasHistory: GasHistoryPoint[];
  pendingTxCount: number;
  addBlock: (block: Block) => void;
  setPendingTxCount: (count: number) => void;
  reset: () => void;
}

export const useChainStore = create<ChainState>((set) => ({
  blocks: [],
  transactions: [],
  gasHistory: [],
  pendingTxCount: 0,
  addBlock: (block) =>
    set((state) => ({
      blocks: [...state.blocks, block],
    })),
  setPendingTxCount: (count) => set({ pendingTxCount: count }),
  reset: () =>
    set({
      blocks: [],
      transactions: [],
      gasHistory: [],
      pendingTxCount: 0,
    }),
}));
