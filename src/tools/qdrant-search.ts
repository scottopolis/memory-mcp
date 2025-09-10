import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { qdrantService } from "../services/qdrant-service.js";

/**
 * Search for similar texts in Qdrant using semantic search
 */

const searchSchema = z.object({
  query: z.string(),
  limit: z.number().optional().default(5),
});

// Tool implementation
export function registerQdrantSearchTool(server: McpServer) {
  server.tool(
    "qdrant-search",
    "Search for similar texts in memory using semantic search",
    searchSchema.shape,
    async (params) => {
      try {
        const { query, limit } = params;

        // Search using the service
        const results = await qdrantService.search(query, limit);

        // Format results for display
        const formattedResults = results.map((result, index) => {
          return `${index + 1}. Score: ${result.score?.toFixed(4) || "N/A"}
   Text: "${result.text || "No text available"}"
   ID: ${result.id}
   Timestamp: ${result.timestamp || "N/A"}`;
        });

        const responseText =
          results.length > 0
            ? `Found ${results.length} similar texts:\n\n${formattedResults.join("\n\n")}`
            : `No similar texts found for query: "${query}"`;

        return {
          content: [
            {
              type: "text",
              text: responseText,
            },
          ],
        };
      } catch (error) {
        console.error("❌ Qdrant search error:", error);
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        return {
          content: [
            {
              type: "text",
              text: `❌ Error searching vector database: ${errorMessage}`,
            },
          ],
        };
      }
    },
  );
}
