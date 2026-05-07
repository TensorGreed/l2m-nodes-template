import { describe, it, expect, vi } from "vitest";
import pkg from "./index.js";
import type { LLMProviderAdapter, ConnectorAdapter, MCPServerAdapter, RegistrationApi } from "./types.js";

/**
 * Smoke test — the package's default export must be a CommunityNodePackage
 * whose `register()` runs without error and contributes at least one
 * adapter. CI catches regressions before npm publish.
 */
describe("community-node package", () => {
  it("exports a valid CommunityNodePackage shape", () => {
    expect(pkg.apiVersion).toBe(1);
    expect(pkg.displayName).toBeTypeOf("string");
    expect(pkg.register).toBeTypeOf("function");
  });

  it("register() runs without error and contributes adapters", async () => {
    const providers: LLMProviderAdapter[] = [];
    const mcpAdapters: MCPServerAdapter[] = [];
    const connectors: ConnectorAdapter[] = [];

    const api: RegistrationApi = {
      registerProvider: (a) => providers.push(a),
      registerMCPAdapter: (a) => mcpAdapters.push(a),
      registerConnector: (a) => connectors.push(a),
      log: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn()
      }
    };

    await pkg.register(api);

    const total = providers.length + mcpAdapters.length + connectors.length;
    expect(total).toBeGreaterThan(0);
    for (const c of connectors) {
      expect(typeof c.definition.id).toBe("string");
      expect(c.definition.id.length).toBeGreaterThan(0);
    }
  });
});
