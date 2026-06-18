import {
  decodeFunctionData,
  decodeEventLog,
  type Abi,
  type Address,
  type Log,
  type Transaction,
} from "viem";
import type { DecodedCall, DecodedEvent } from "../types";

export function decodeTxCall(
  tx: Transaction,
  abi: Abi,
): DecodedCall | null {
  if (!tx.input || tx.input === "0x") return null;
  try {
    const decoded = decodeFunctionData({ abi, data: tx.input });
    const args: Record<string, unknown> = {};
    const fragment = abi.find(
      (item) => item.type === "function" && item.name === decoded.functionName,
    );
    if (fragment && "inputs" in fragment && fragment.inputs) {
      for (let i = 0; i < fragment.inputs.length; i++) {
        const input = fragment.inputs[i]!;
        const val = decoded.args?.[i];
        args[input.name ?? `arg${i}`] = val;
      }
    }
    return { functionName: decoded.functionName, args };
  } catch {
    return null;
  }
}

export function decodeLogs(
  logs: Log[],
  abi: Abi,
  _txAddress?: Address,
): DecodedEvent[] {
  const results: DecodedEvent[] = [];
  for (const log of logs) {
    try {
      const decoded = decodeEventLog({
        abi,
        data: log.data,
        topics: log.topics as [Address, ...Address[]],
        strict: false,
      });
      const args: Record<string, unknown> = {};
      const fragment = abi.find(
        (item) => item.type === "event" && item.name === decoded.eventName,
      );
      if (fragment && "inputs" in fragment && fragment.inputs) {
        for (const input of fragment.inputs) {
          if ("indexed" in input && input.indexed) continue;
          const key = input.name ?? "";
          if (key && decoded.args && key in decoded.args) {
            const argsObj = decoded.args as unknown as Record<string, unknown>;
            args[key] = argsObj[key];
          }
        }
      }
      results.push({ eventName: decoded.eventName ?? "unknown", args });
    } catch {
      results.push({ eventName: "unknown", args: {} });
    }
  }
  return results;
}

export function tryDecodeFunctionName(
  input: string,
  abi: Abi,
): string | null {
  try {
    const decoded = decodeFunctionData({ abi, data: input as Address });
    return decoded.functionName;
  } catch {
    return null;
  }
}
