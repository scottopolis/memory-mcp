#!/usr/bin/env node

import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { registerQdrantUpsertTool } from "./tools/qdrant-upsert.js";
import { registerQdrantSearchTool } from "./tools/qdrant-search.js";

async function main() {
  // Create server instance
  const server = new McpServer({
    name: "memory-mcp-server",
    version: "0.0.1",
    capabilities: {
      tools: {
        "qdrant-upsert": {
          description: "Add memory to qdrant by upserting a text as a vector",
          inputSchema: {
            type: "object",
            properties: {
              data: {
                type: "string",
                description: "Text to store as a memory in the vector database",
              },
            },
            required: ["data"],
          },
        },
        "qdrant-search": {
          description:
            "Search for similar texts in memory using semantic search",
          inputSchema: {
            type: "object",
            properties: {
              query: {
                type: "string",
                description: "Search query to find similar memories",
              },
              limit: {
                type: "number",
                description: "Maximum number of results to return",
                default: 5,
              },
            },
            required: ["query"],
          },
        },
      },
      prompts: {},
      resources: {},
    },
  });

  // Register all tools, resources, and prompts
  registerQdrantUpsertTool(server);
  registerQdrantSearchTool(server);

  // Create stdio transport
  const transport = new StdioServerTransport();

  // Connect server to transport
  await server.connect(transport);
  console.error("🔗 Memory MCP Server running on stdio");

  // Keep the process running
  process.stdin.resume();
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
