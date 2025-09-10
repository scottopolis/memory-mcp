import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { qdrantService } from "../services/qdrant-service.js";

/**
 * Upsert data to qdrant by creating embeddings and storing vectors
 */

const upsertSchema = z.object({
  data: z.string(),
});

// Tool implementation
export function registerQdrantUpsertTool(server: McpServer) {
  server.tool(
    "qdrant-upsert",
    "Add memory to qdrant by upserting a text as a vector",
    upsertSchema.shape,
    async (params) => {
      try {
        const { data } = params;

        // Upsert using the service
        const result = await qdrantService.upsert(data);

        return {
          content: [
            {
              type: "text",
              text: `✅ Successfully stored text in vector database\nID: ${result.id}\nText: "${data}"\nVector dimensions: ${result.vectorDimensions}`,
            },
          ],
        };
      } catch (error) {
        console.error("❌ Qdrant upsert error:", error);
        const errorMessage =
          error instanceof Error ? error.message : String(error);

        return {
          content: [
            {
              type: "text",
              text: `❌ Error storing text in vector database: ${errorMessage}`,
            },
          ],
        };
      }
    },
  );
}
