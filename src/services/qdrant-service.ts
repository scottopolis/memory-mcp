import { QdrantClient } from "@qdrant/js-client-rest";
import OpenAI from "openai";
import { randomUUID } from "crypto";
import type {
  QdrantConfig,
  SearchResult,
  UpsertResult,
} from "../types/qdrant-types";

export class QdrantService {
  private openai: OpenAI;
  private qdrantClient: QdrantClient;
  private config: QdrantConfig;

  constructor(config?: Partial<QdrantConfig>) {
    this.config = {
      collectionName: "text_embeddings",
      embeddingModel: "text-embedding-3-small",
      vectorDimensions: 1536,
      ...config,
    };

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    this.qdrantClient = new QdrantClient({
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
    });
  }

  /**
   * Generate embeddings for text using OpenAI
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.openai.embeddings.create({
        model: this.config.embeddingModel,
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error("Error generating embedding:", error);
      throw error;
    }
  }

  /**
   * Initialize the Qdrant collection if it doesn't exist
   */
  async initializeCollection(): Promise<void> {
    try {
      const collections = await this.qdrantClient.getCollections();
      const collectionNames = collections.collections.map((c) => c.name);

      if (!collectionNames.includes(this.config.collectionName)) {
        await this.qdrantClient.createCollection(this.config.collectionName, {
          vectors: {
            size: this.config.vectorDimensions,
            distance: "Cosine",
          },
          optimizers_config: {
            default_segment_number: 2,
          },
        });

        console.error(
          `Collection '${this.config.collectionName}' created successfully`,
        );
      }
    } catch (error) {
      console.error("Error initializing collection:", error);
      throw error;
    }
  }

  /**
   * Search for similar texts using semantic search
   */
  async search(query: string, limit: number = 5) {
    try {
      // Generate embedding for the query
      const queryVector = await this.generateEmbedding(query);

      // Search in Qdrant
      const searchParams = {
        vector: queryVector,
        limit: limit,
        with_payload: true,
      };

      const results = await this.qdrantClient.search(
        this.config.collectionName,
        searchParams,
      );

      // Format results
      return results.map((result) => ({
        id: result.id,
        score: result.score,
        text: result.payload?.text,
        timestamp: result.payload?.timestamp,
        payload: result.payload,
      }));
    } catch (error) {
      console.error("Error searching in Qdrant:", error);
      throw error;
    }
  }

  /**
   * Upsert data to Qdrant by creating embeddings and storing vectors
   */
  async upsert(text: string, id?: string): Promise<UpsertResult> {
    try {
      // Initialize collection
      await this.initializeCollection();

      // Generate embedding
      const vector = await this.generateEmbedding(text);

      // Generate ID if not provided
      const pointId = id || randomUUID();

      // Prepare the point for upsertion
      const point = {
        id: pointId,
        vector: vector,
        payload: {
          text: text,
          timestamp: new Date().toISOString(),
        },
      };

      // Upsert to Qdrant
      await this.qdrantClient.upsert(this.config.collectionName, {
        wait: true,
        points: [point],
      });

      console.error(`Successfully upserted point with ID: ${pointId}`);

      return {
        id: pointId,
        vectorDimensions: vector.length,
      };
    } catch (error) {
      console.error("Error upserting to Qdrant:", error);
      throw error;
    }
  }

  /**
   * Get collection info
   */
  async getCollectionInfo() {
    try {
      return await this.qdrantClient.getCollection(this.config.collectionName);
    } catch (error) {
      console.error("Error getting collection info:", error);
      throw error;
    }
  }
}

// Export a default instance
export const qdrantService = new QdrantService();
