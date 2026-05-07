# l2m-nodes-template

Scaffold for an [L2M](https://lsquarem.com) community-node package. Use this as a starting point for `l2m-nodes-*` packages that contribute LLM providers, MCP transports, or connectors into a running L2M instance.

> **What is L2M?** [L2M](https://github.com/TensorGreed/ai-orchestrator) is the MCP-native agent runtime. Community packages let you extend any L2M instance with new adapters via `npm install` from the Studio Settings UI — no fork, no PR.

## What's in this scaffold

```
l2m-nodes-template/
├── src/
│   ├── index.ts        # default-exported CommunityNodePackage
│   ├── connector.ts    # sample connector adapter (replace with your own)
│   ├── types.ts        # local types matching the community-sdk contract
│   └── index.test.ts   # smoke test that register() runs cleanly
├── package.json        # has the `l2m: { kind, apiVersion }` manifest
├── tsconfig.json
└── .github/workflows/ci.yml
```

The sample is a connector that returns hardcoded data — minimal, no external dependencies, builds and passes tests on a fresh clone. Replace the connector body with your real integration.

## Quick start

```bash
# 1. Use this template (or `git clone` and rename)
git clone https://github.com/TensorGreed/l2m-nodes-template.git l2m-nodes-myadapter
cd l2m-nodes-myadapter

# 2. Rename the package (edit `name` and metadata in package.json)
#    Important: the npm name MUST start with `l2m-nodes-` for the L2M loader to pick it up.

# 3. Install dev deps
npm install

# 4. Build + test
npm run build
npm test

# 5. Edit src/index.ts to register your adapter:
#    api.registerProvider(yourLlmAdapter)        # for a new LLM provider
#    api.registerMCPAdapter(yourMcpAdapter)      # for a new MCP transport
#    api.registerConnector(yourConnectorAdapter) # for a SaaS / data integration

# 6. Publish
npm publish
```

## What you can register

The `RegistrationApi` (passed to your `register()` function) exposes three contribution points:

| Method | Adds | Example use case |
|---|---|---|
| `registerProvider(adapter)` | LLM provider | Cohere, Mistral, custom-gateway, fine-tuned in-house model |
| `registerMCPAdapter(adapter)` | MCP server transport | Custom MCP transport (websocket, gRPC, signed-RPC) |
| `registerConnector(adapter)` | External-system connector | SaaS API integration (Zendesk, Shopify, Linear, etc.) |

Custom workflow node types (full new node-config UI + executor handler) are not yet contributable from community packages — they require hooking the executor's dispatch tables. For now, custom node types should be in-tree PRs to L2M itself.

## Authoring an adapter

### LLM provider

```ts
import type { LLMProviderAdapter } from "./types.js";

export const cohereProvider: LLMProviderAdapter = {
  definition: { id: "cohere", label: "Cohere", supportsToolCalling: true },
  async generate(input, ctx) {
    // input: { provider, messages, tools? } — full canonical L2M shape
    // ctx:   { resolveSecret(secretRef) } — resolve secret-refs to plaintext
    // Return: { content: string, toolCalls?: [...], usage?: {...} }
    // Match @ai-orchestrator/provider-sdk's LLMProviderAdapter signature.
    throw new Error("not implemented");
  }
};
```

### Connector

See [`src/connector.ts`](src/connector.ts) for the working sample. Real connectors usually:
1. Use `ctx.resolveSecret(config.apiKeySecretRef)` to get the API key from L2M's secret store.
2. Make HTTP calls (using whatever fetch lib you like — none ships in this template).
3. Return a `ConnectorFetchResult`-shaped object.

### MCP adapter

Implement `discoverTools()` and `invokeTool()`. See `@ai-orchestrator/mcp-sdk`'s built-in `HttpMCPServerAdapter` and `StdioMCPServerAdapter` for canonical examples.

## Manifest

Your `package.json` must include the `l2m` field:

```json
{
  "name": "l2m-nodes-yourname",
  "version": "1.0.0",
  "type": "module",
  "main": "./dist/index.js",
  "l2m": {
    "kind": "community-node-package",
    "apiVersion": 1
  }
}
```

The L2M loader checks both fields before importing. `apiVersion` is the contract version — `1` is the current version.

## Testing locally against a real L2M instance

1. In your L2M `.env`: set `COMMUNITY_NODES_ENABLED=true` and (optionally) `COMMUNITY_NODES_ALLOWLIST=l2m-nodes-yourname`.
2. Build your package (`npm run build`) — produces `dist/`.
3. From your L2M `apps/api/data/plugins` directory:
   ```bash
   npm install /path/to/your/l2m-nodes-yourname
   ```
4. Restart L2M (or hit `POST /api/community-nodes/reload` as admin).
5. Open Studio → Settings → Community Nodes — your package should show as `loaded`.
6. The new adapter is now selectable in the relevant Studio dropdowns.

## Threat model

When your package is loaded, your adapter code runs with the full privileges of the L2M API process:
- It can resolve any secret via `ctx.resolveSecret`.
- It can make outbound HTTP calls.
- It can read/write the L2M data directory.

L2M's protections (admin-only install, `--ignore-scripts`, allowlist, manifest validation) reduce supply-chain risk but do not sandbox the adapter at runtime. Treat your published package the same way you'd treat any npm dependency: review what you ship, follow least-privilege practices, and be transparent about external services your adapter calls.

## Reference

- L2M repo: https://github.com/TensorGreed/ai-orchestrator
- Community-nodes docs: https://lsquarem.com/docs/extensions/community-nodes
- `@ai-orchestrator/community-sdk` types: [packages/community-sdk](https://github.com/TensorGreed/ai-orchestrator/tree/main/packages/community-sdk)

## License

MIT — see [LICENSE](LICENSE).
