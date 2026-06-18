import { create } from "zustand";
import type { Abi, Address } from "viem";
import type { StoredAbi } from "../types";

interface AbiState {
  abis: Map<Address, StoredAbi>;
  addAbi: (address: Address, abi: Abi) => void;
  removeAbi: (address: Address) => void;
  getAbi: (address: Address) => Abi | undefined;
}

function countAbiItems(abi: Abi): { functionCount: number; eventCount: number } {
  let functionCount = 0;
  let eventCount = 0;
  for (const item of abi) {
    if (item.type === "function") functionCount++;
    if (item.type === "event") eventCount++;
  }
  return { functionCount, eventCount };
}

export const useAbiStore = create<AbiState>((set, get) => ({
  abis: new Map(),

  addAbi: (address, abi) => {
    const { functionCount, eventCount } = countAbiItems(abi);
    const entry: StoredAbi = { address, abi, functionCount, eventCount };
    set((state) => {
      const newMap = new Map(state.abis);
      newMap.set(address, entry);
      return { abis: newMap };
    });
  },

  removeAbi: (address) =>
    set((state) => {
      const newMap = new Map(state.abis);
      newMap.delete(address);
      return { abis: newMap };
    }),

  getAbi: (address) => get().abis.get(address)?.abi,
}));
