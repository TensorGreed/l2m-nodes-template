/**
 * Minimal local types matching the @ai-orchestrator/community-sdk contract
 * (apiVersion 1). This file is a stand-in until @ai-orchestrator/* packages
 * are published to npm — once they are, replace this whole module with:
 *
 *   import type {
 *     CommunityNodePackage,
 *     RegistrationApi
 *   } from "@ai-orchestrator/community-sdk";
 *
 * The contract is structural — the runtime doesn't care which file the
 * types come from, only that the shape matches.
 */

export interface ProviderDefinition {
  id: string;
  label: string;
  supportsToolCalling?: boolean;
  // … extend as needed; see L2M's @ai-orchestrator/shared for the full shape
}

export interface LLMProviderAdapter {
  definition: ProviderDefinition;
  generate(input: unknown, ctx: unknown): Promise<unknown>;
}

export interface ConnectorDefinition {
  id: string;
  label: string;
  category?: string;
}

export interface ConnectorAdapter {
  definition: ConnectorDefinition;
  testConnection(config: Record<string, unknown>, ctx: unknown): Promise<{ ok: boolean; message: string }>;
  fetchData(config: Record<string, unknown>, ctx: unknown): Promise<unknown>;
}

export interface MCPServerDefinition {
  id: string;
  label: string;
  description?: string;
  configSchema?: unknown;
}

export interface MCPServerAdapter {
  definition: MCPServerDefinition;
  discoverTools(config: Record<string, unknown>, ctx: unknown): Promise<unknown[]>;
  invokeTool(toolName: string, args: Record<string, unknown>, config: Record<string, unknown>, ctx: unknown): Promise<unknown>;
}

export interface RegistrationApi {
  registerProvider(adapter: LLMProviderAdapter): void;
  registerMCPAdapter(adapter: MCPServerAdapter): void;
  registerConnector(adapter: ConnectorAdapter): void;
  log: {
    info(message: string, fields?: Record<string, unknown>): void;
    warn(message: string, fields?: Record<string, unknown>): void;
    error(message: string, fields?: Record<string, unknown>): void;
  };
}

export interface CommunityNodePackage {
  apiVersion: 1;
  displayName: string;
  description?: string;
  author?: string;
  homepage?: string;
  license?: string;
  l2mVersion?: string;
  register(api: RegistrationApi): void | Promise<void>;
}
