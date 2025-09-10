export interface QdrantConfig {
  collectionName: string;
  embeddingModel: string;
  vectorDimensions: number;
}

export interface SearchResult {
  id: string | number;
  score?: number;
  text?: any;
  timestamp?: string;
  payload?: Record<string, any>;
}

export interface UpsertResult {
  id: string;
  vectorDimensions: number;
}
