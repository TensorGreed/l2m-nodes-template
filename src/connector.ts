/**
 * Sample connector adapter. Demonstrates the structural contract a
 * community-node package's connector must implement. Replace the
 * `definition` and the bodies of `testConnection` + `fetchData` with your
 * actual integration logic — auth, HTTP calls, error mapping, etc.
 *
 * The L2M runtime calls these methods at workflow-execution time. The
 * `ctx` argument carries `resolveSecret` (so you can resolve secret-refs
 * passed in `config` to plaintext values) and other runtime helpers — see
 * @ai-orchestrator/connector-sdk's `ConnectorExecutionContext` for the
 * full surface once that package is on npm.
 */

import type { ConnectorAdapter } from "./types.js";

export const sampleConnector: ConnectorAdapter = {
  definition: {
    id: "sample-static-data",
    label: "Sample · Static Data",
    category: "Demo"
  },

  async testConnection(_config, _ctx) {
    // Real connectors should hit the upstream API to verify creds + reachability.
    return { ok: true, message: "Sample connector — always returns ok." };
  },

  async fetchData(config, _ctx) {
    const limit = typeof config.limit === "number" ? Math.max(1, Math.min(100, config.limit)) : 5;
    return {
      items: Array.from({ length: limit }, (_, i) => ({
        id: `item-${i + 1}`,
        title: `Sample item ${i + 1}`,
        createdAt: new Date().toISOString()
      })),
      cursor: null
    };
  }
};
