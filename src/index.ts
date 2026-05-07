/**
 * Default-exported community-node package. The L2M loader imports this
 * file once at registration time and calls `register(api)` with a live
 * RegistrationApi backed by the running L2M instance's registries.
 *
 * Adapters you register here become available in the Studio canvas
 * immediately — no L2M restart needed.
 *
 * To add more contributions:
 *   - api.registerProvider(yourLlmAdapter)
 *   - api.registerMCPAdapter(yourMcpAdapter)
 *   - api.registerConnector(yourConnectorAdapter)
 */

import type { CommunityNodePackage } from "./types.js";
import { sampleConnector } from "./connector.js";

const pkg: CommunityNodePackage = {
  apiVersion: 1,
  displayName: "L2M Community Node Template",
  description: "Scaffold package with one sample connector. Replace with your own adapters and publish to npm.",
  author: "Your Name <you@example.com>",
  homepage: "https://github.com/your-org/l2m-nodes-template",
  license: "MIT",

  register(api) {
    api.log.info("Registering sample connector", { connectorId: sampleConnector.definition.id });
    api.registerConnector(sampleConnector);
  }
};

export default pkg;
