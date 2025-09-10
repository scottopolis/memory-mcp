# Memory MCP Server

A Model Context Protocol (MCP) server that provides long-term memory capabilities by storing and searching text data using Qdrant vector database and OpenAI embeddings.

## What It Does

This MCP server enables AI assistants to store and retrieve information semantically by:

- **Storing memories**: Converts text to vector embeddings using OpenAI's embedding models and stores them in Qdrant
- **Semantic search**: Finds similar stored content based on semantic meaning rather than exact keyword matches
- **Persistent memory**: Maintains information across conversations and sessions

## How It Works

The server exposes two main MCP tools:

### `qdrant-upsert`
Stores text as a memory by:
1. Converting the input text to vector embeddings using OpenAI's `text-embedding-3-small` model
2. Storing the vector and original text in a Qdrant collection with timestamp metadata
3. Returns a unique ID for the stored memory

### `qdrant-search` 
Retrieves similar memories by:
1. Converting the search query to vector embeddings
2. Performing cosine similarity search in Qdrant 
3. Returning ranked results with similarity scores and original text

## Setup

1. Install dependencies: `npm install`
2. Configure environment variables:
   ```
   OPENAI_API_KEY=your_openai_key
   QDRANT_URL=your_qdrant_url
   QDRANT_API_KEY=your_qdrant_key
   MCP_PORT=3002
   ```
3. Run: `npm run dev`

The server runs on HTTP and accepts MCP requests at `/mcp` endpoint.
