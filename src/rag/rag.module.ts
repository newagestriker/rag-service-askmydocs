import { Module } from '@nestjs/common';
import { RagService } from './rag.service';
import { RagResolver } from './rag.resolver';
import { IngestionModule } from 'src/ingestion/ingestion.module';

@Module({
  imports: [IngestionModule],
  providers: [RagService, RagResolver],
})
export class RagModule {}
