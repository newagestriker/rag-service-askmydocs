import { Resolver, Query, Args, Mutation } from '@nestjs/graphql';
import { DocumentChunk } from './entities/document.entity';
import { DocumentsService } from './documents.service';
import { SearchDocumentsInput } from './dto/search-documents.input';
import { IngestionService } from 'src/ingestion/ingestion.service';
import { IngestionResult } from './entities/ingestion-result.entity';
import { VectorStoreService } from 'src/ingestion/services/vector-store/vector-store.service';

@Resolver(() => DocumentChunk)
export class DocumentsResolver {
  constructor(
    private readonly documentsService: DocumentsService,
    private readonly ingestionService: IngestionService,
    private readonly vectorStoreService: VectorStoreService,
  ) {}

  @Query(() => [DocumentChunk], { name: 'searchDocs' })
  search(@Args('input') input: SearchDocumentsInput) {
    return this.documentsService.search(input);
  }

  @Mutation(() => IngestionResult, { name: 'ingestFramework' })
  ingest(@Args('framework') framework: string) {
    return this.ingestionService.ingest(framework as 'nestjs' | 'nextjs');
  }

  @Mutation(() => Boolean, { name: 'resetVectorStore' })
  async reset() {
    await this.vectorStoreService.resetCollection();
    return true;
  }
}
