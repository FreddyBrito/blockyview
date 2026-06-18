import { createPublicClient, http, webSocket, type PublicClient } from "viem";
import { hardhat } from "viem/chains";

export function createWsClient(url: string): PublicClient {
  return createPublicClient({
    chain: hardhat,
    transport: webSocket(url),
  });
}

export function createHttpClient(url: string): PublicClient {
  return createPublicClient({
    chain: hardhat,
    transport: http(url),
  });
}
