import { Injectable } from '@nestjs/common';
import { VectorStoreService } from '../ingestion/services/vector-store/vector-store.service';
import { EmbeddingService } from '../ingestion/services/embedding/embedding.service';
import { SearchDocumentsInput } from './dto/search-documents.input';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly vectorStore: VectorStoreService,
    private readonly embedding: EmbeddingService,
  ) {}

  async search({ query, framework, limit = 5 }: SearchDocumentsInput) {
    const vector = await this.embedding.embed(query);
    return this.vectorStore.search(vector, { framework, limit });
  }
}