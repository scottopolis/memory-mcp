import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { qdrantService } from "../services/qdrant-service.js";

interface MemoryData {
  id: string;
  text: string;
  timestamp: string;
  vectorDimensions: number;
}

interface MemoryStats {
  totalMemories: number;
  collectionName: string;
  vectorDimensions: number;
  oldestMemory: string;
  newestMemory: string;
}

export function registerMemoryResources(server: McpServer) {
  // Register memory collection resource
  server.registerResource(
    "memory-collection",
    new ResourceTemplate("memory://collection/{limit?}", {
      list: undefined,
    }),
    {
      title: "Memory Collection",
      description: "List of all stored memories",
      mimeType: "application/json",
    },
    async (uri, { limit }) => {
      const memories = await fetchAllMemories(
        limit ? parseInt(limit as string) : 50,
      );
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(memories, null, 2),
          },
        ],
      };
    },
  );

  // Register memory stats resource
  server.registerResource(
    "memory-stats",
    new ResourceTemplate("memory://stats", { list: undefined }),
    {
      title: "Memory Statistics",
      description: "Statistics about the memory database",
      mimeType: "application/json",
    },
    async (uri) => {
      const stats = await fetchMemoryStats();
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(stats, null, 2),
          },
        ],
      };
    },
  );

  // Register specific memory resource
  server.registerResource(
    "memory-item",
    new ResourceTemplate("memory://item/{id}", { list: undefined }),
    {
      title: "Memory Item",
      description: "Individual memory by ID",
      mimeType: "application/json",
    },
    async (uri, { id }) => {
      const memory = await fetchMemoryById(id as string);
      return {
        contents: [
          {
            uri: uri.href,
            text: JSON.stringify(memory, null, 2),
          },
        ],
      };
    },
  );
}

// Memory data fetching functions
async function fetchAllMemories(limit: number = 50) {
  try {
    // Use a broad search to get all memories
    const results = await qdrantService.search("", limit);
    return results.map((result) => ({
      id: result.id as string,
      text: result.text || "",
      timestamp: result.timestamp || "",
      vectorDimensions: 1536, // Default for text-embedding-3-small
    }));
  } catch (error) {
    console.error("Error fetching all memories:", error);
    return [];
  }
}

async function fetchMemoryStats() {
  try {
    const collectionInfo = await qdrantService.getCollectionInfo();
    const allMemories = await fetchAllMemories(1000);

    const timestamps = allMemories
      .map((m) => m.timestamp)
      .filter((t) => t)
      .sort();

    return {
      totalMemories: collectionInfo.points_count || 0,
      collectionName: "text_embeddings",
      vectorDimensions: 1536,
      oldestMemory: timestamps[0] || "N/A",
      newestMemory: timestamps[timestamps.length - 1] || "N/A",
    };
  } catch (error) {
    console.error("Error fetching memory stats:", error);
    return {
      totalMemories: 0,
      collectionName: "text_embeddings",
      vectorDimensions: 1536,
      oldestMemory: "N/A",
      newestMemory: "N/A",
    };
  }
}

async function fetchMemoryById(id: string) {
  try {
    // Search for memories and find the one with matching ID
    const results = await qdrantService.search("", 1000);
    const memory = results.find((result) => result.id === id);

    if (!memory) {
      return null;
    }

    return {
      id: memory.id as string,
      text: memory.text || "",
      timestamp: memory.timestamp || "",
      vectorDimensions: 1536,
    };
  } catch (error) {
    console.error("Error fetching memory by ID:", error);
    return null;
  }
}
