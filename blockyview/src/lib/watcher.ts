import { type PublicClient, type Block, type Transaction } from "viem";
import { createWsClient, createHttpClient } from "./client";
import { useChainStore } from "../store/useChainStore";
import { useConnectionStore } from "../store/useConnectionStore";
import { MAX_BLOCKS, MAX_TRANSACTIONS, MAX_GAS_HISTORY, type GasHistoryPoint } from "../types";

let wsClient: PublicClient | null = null;
let httpClient: PublicClient | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectDelay = 1000;
let unwatchFns: (() => void)[] = [];
let latestBlockNumber = 0n;

const MAX_RECONNECT_DELAY = 30000;

function getChainStore() {
  return useChainStore.getState();
}

function getConnectionStore() {
  return useConnectionStore.getState();
}

function buildGasHistoryPoint(block: Block): GasHistoryPoint {
  const txs = block.transactions as Transaction[];
  return {
    blockNumber: block.number!,
    timestamp: block.timestamp!,
    baseFeePerGas: block.baseFeePerGas ?? null,
    gasUsed: block.gasUsed,
    gasLimit: block.gasLimit,
    gasPrice: txs[0]?.gasPrice ?? 0n,
    txCount: txs.length,
  };
}

function trimMemory() {
  const store = getChainStore();
  const blocks = store.blocks;
  if (blocks.length > MAX_BLOCKS) {
    useChainStore.setState({ blocks: blocks.slice(blocks.length - MAX_BLOCKS) });
  }
  const txs = useChainStore.getState().transactions;
  if (txs.length > MAX_TRANSACTIONS) {
    useChainStore.setState({
      transactions: txs.slice(txs.length - MAX_TRANSACTIONS),
    });
  }
  const gas = useChainStore.getState().gasHistory;
  if (gas.length > MAX_GAS_HISTORY) {
    useChainStore.setState({
      gasHistory: gas.slice(gas.length - MAX_GAS_HISTORY),
    });
  }
}

function handleBlock(block: Block) {
  const blockNum = block.number!;
  if (blockNum <= latestBlockNumber) return;
  latestBlockNumber = blockNum;

  const txs = block.transactions as Transaction[];
  const chainStore = getChainStore();

  chainStore.addBlock(block);

  useChainStore.setState((state) => ({
    transactions: [...state.transactions, ...txs],
    gasHistory: [...state.gasHistory, buildGasHistoryPoint(block)],
  }));

  trimMemory();
}

function handlePendingTransactions(txHashes: `0x${string}`[]) {
  useChainStore.setState({ pendingTxCount: txHashes.length });
}

function startPolling(url: string) {
  stopPolling();
  httpClient = createHttpClient(url);
  getConnectionStore().setStatus("polling");
  getConnectionStore().setTransportMode("http");

  pollTimer = setInterval(async () => {
    try {
      const block = await httpClient!.getBlock({
        includeTransactions: true,
        blockTag: "latest",
      });
      handleBlock(block);
    } catch {
      getConnectionStore().setStatus("reconnecting");
      stopPolling();
      scheduleReconnect();
    }
  }, 2000);
}

function stopPolling() {
  if (pollTimer !== null) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  httpClient = null;
}

function cleanupWs() {
  unwatchFns.forEach((fn) => fn());
  unwatchFns = [];
  wsClient = null;
}

function scheduleReconnect() {
  if (reconnectTimer !== null) return;
  getConnectionStore().setStatus("reconnecting");

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    const url = getConnectionStore().rpcUrl;
    connectWs(url);
  }, reconnectDelay);

  reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY);
}

function connectWs(url: string) {
  cleanupWs();
  stopPolling();

  try {
    wsClient = createWsClient(url);
  } catch {
    scheduleReconnect();
    return;
  }

  const unwatchBlock = wsClient.watchBlocks({
    includeTransactions: true,
    onBlock: (block) => {
      reconnectDelay = 1000;
      getConnectionStore().setStatus("ws-connected");
      getConnectionStore().setTransportMode("ws");
      handleBlock(block);
    },
    onError: () => {
      cleanupWs();
      startPolling(url);
    },
  });

  const unwatchPending = wsClient.watchPendingTransactions({
    onTransactions: handlePendingTransactions,
    onError: () => {
      cleanupWs();
      startPolling(url);
    },
  });

  unwatchFns.push(unwatchBlock, unwatchPending);
}

export function startWatching(rpcUrl: string) {
  stopWatching();
  latestBlockNumber = 0n;
  connectWs(rpcUrl);
}

export function stopWatching() {
  cleanupWs();
  stopPolling();
  if (reconnectTimer !== null) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  reconnectDelay = 1000;
  getConnectionStore().setStatus("disconnected");
}
