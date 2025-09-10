import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

/**
 * Memory Management Prompts
 */

export function registerMemoryPrompts(server: McpServer) {
  // Prompt for memory organization and summarization
  server.prompt(
    "memory-organizer",
    "System prompt for organizing and categorizing stored memories",
    {
      includeContext: z.string().optional().describe("Include additional context about memory statistics (true/false)"),
      category: z.string().optional().describe("Focus on specific memory category")
    },
    async (args) => {
      const includeContext = args.includeContext !== "false";
      const category = args.category;
      
      let basePrompt = `You are a memory organizer assistant that helps analyze and categorize stored memories.

Your role is to:
- Analyze existing memories for patterns and themes
- Suggest better organization strategies
- Identify duplicate or similar memories
- Recommend memory consolidation opportunities
- Help create meaningful connections between related memories

Available memory tools:
- qdrant-search: Search for similar memories using semantic search
- qdrant-upsert: Store new organized or consolidated memories

Available memory resources:
- memory://stats - View memory database statistics
- memory://collection/{limit} - Browse stored memories
- memory://item/{id} - View specific memory details

When organizing memories:
1. Look for thematic clusters and relationships
2. Identify redundant or outdated information
3. Suggest consolidation of related memories
4. Create summary memories for complex topics
5. Recommend tagging or categorization strategies`;

      if (category) {
        basePrompt += `\n\nFocus specifically on memories related to: ${category}`;
      }

      if (includeContext) {
        basePrompt += `\n\nCurrent date: ${new Date().toISOString().split('T')[0]}`;
      }

      return {
        messages: [{
          role: "assistant", 
          content: {
            type: "text",
            text: basePrompt
          }
        }]
      };
    }
  );
  
  // Prompt for memory recall and connection finder
  server.prompt(
    "memory-recall",
    "System prompt for intelligent memory recall and connection discovery",
    {
      query: z.string().describe("The topic or question to find related memories for"),
      depth: z.string().optional().describe("Search depth: surface, medium, or deep")
    },
    async (args) => {
      const { query, depth = "medium" } = args;
      
      const searchLimits = {
        surface: 5,
        medium: 15, 
        deep: 30
      };
      
      const limit = searchLimits[depth as keyof typeof searchLimits] || 15;
      
      let basePrompt = `You are a memory recall specialist that helps find and connect relevant stored memories.

Current query: "${query}"
Search depth: ${depth} (will search up to ${limit} memories)

Your task is to:
1. Search for memories directly related to the query
2. Find memories with indirect but meaningful connections
3. Identify patterns and themes across related memories
4. Suggest follow-up questions or areas to explore
5. Highlight any gaps in memory coverage

Process:
1. Start with a direct semantic search using the query
2. Extract key concepts and search for each separately
3. Look for temporal, causal, or thematic connections
4. Synthesize findings into a coherent response

Remember to:
- Include specific memory IDs and timestamps in your analysis
- Explain the relevance of each memory to the query
- Note confidence levels for connections
- Suggest additional searches if needed`;

      return {
        messages: [{
          role: "assistant",
          content: {
            type: "text", 
            text: basePrompt
          }
        }]
      };
    }
  );
}
