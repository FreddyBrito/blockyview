import type { Block, Transaction, Abi, Address } from "viem";

export type { Block, Transaction, Abi, AbiFunction, AbiEvent, Address } from "viem";

export type ConnectionStatus = "ws-connected" | "polling" | "reconnecting" | "disconnected";

export type TransportMode = "ws" | "http";

export interface GasHistoryPoint {
  blockNumber: bigint;
  timestamp: bigint;
  baseFeePerGas: bigint | null;
  gasUsed: bigint;
  gasLimit: bigint;
  gasPrice: bigint;
  txCount: number;
}

export interface GraphNode {
  id: string;
  address: Address;
  isContract: boolean;
  txCount: number;
  balance?: bigint;
}

export interface GraphEdge {
  source: string;
  target: string;
  txCount: number;
  totalValue: bigint;
}

export interface StoredAbi {
  address: Address;
  abi: Abi;
  functionCount: number;
  eventCount: number;
}

export interface DecodedCall {
  functionName: string;
  args: Record<string, unknown>;
}

export interface DecodedEvent {
  eventName: string;
  args: Record<string, unknown>;
}

export const MAX_BLOCKS = 500;
export const MAX_TRANSACTIONS = 5000;
export const MAX_GAS_HISTORY = 200;

export interface ChainStore {
  blocks: Block[];
  transactions: Transaction[];
  gasHistory: GasHistoryPoint[];
  pendingTxCount: number;
  addBlock: (block: Block) => void;
  setPendingTxCount: (count: number) => void;
  reset: () => void;
}

export interface ConnectionStore {
  status: ConnectionStatus;
  rpcUrl: string;
  transportMode: TransportMode;
  setStatus: (status: ConnectionStatus) => void;
  setRpcUrl: (url: string) => void;
  setTransportMode: (mode: TransportMode) => void;
}

export interface AbiStore {
  abis: Map<Address, StoredAbi>;
  addAbi: (address: Address, abi: Abi) => void;
  removeAbi: (address: Address) => void;
  getAbi: (address: Address) => Abi | undefined;
}
