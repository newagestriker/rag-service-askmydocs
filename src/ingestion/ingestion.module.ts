import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IngestionService } from './ingestion.service';
import { FetchService } from './services/fetch/fetch.service';
import { ExtractService } from './services/extract/extract.service';
import { ChunkService } from './services/chunk/chunk.service';
import { EmbeddingService } from './services/embedding/embedding.service';
import { VectorStoreService } from './services/vector-store/vector-store.service';

@Module({
  imports: [ConfigModule],
  providers: [
    IngestionService,
    FetchService,
    ChunkService,
    EmbeddingService,
    VectorStoreService,
  ],
  exports: [IngestionService, EmbeddingService, VectorStoreService],
})
export class IngestionModule {}
