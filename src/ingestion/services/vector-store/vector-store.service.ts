import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';
import { v4 as uuid } from 'uuid';

const COLLECTION = 'dev_docs';
const VECTOR_SIZE = 768; // nomic-embed-text output size

@Injectable()
export class VectorStoreService implements OnModuleInit {
  private readonly logger = new Logger(VectorStoreService.name);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  private client: QdrantClient = undefined as any;

  constructor(private config: ConfigService) {}

  async onModuleInit() {
    this.client = new QdrantClient({
      url: this.config.get<string>('QDRANT_URL', 'http://localhost:6333'),
    });
    await this.ensureCollection();
  }

  private async ensureCollection() {
    const collections = await this.client.getCollections();
    const exists = collections.collections.some((c) => c.name === COLLECTION);
    if (!exists) {
      await this.client.createCollection(COLLECTION, {
        vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
      });
      this.logger.log(`Created collection: ${COLLECTION}`);
    }
  }

  async upsert(
    chunks: { text: string; vector: number[]; payload: Record<string, any> }[],
  ) {
    const points = chunks.map((chunk) => ({
      id: uuid(),
      vector: chunk.vector,
      payload: chunk.payload,
    }));
    await this.client.upsert(COLLECTION, { points });
    this.logger.log(`Upserted ${points.length} points`);
  }

  async search(
    vector: number[],
    filters: { framework?: string; limit?: number },
  ) {
    const { framework, limit = 5 } = filters;
    const result = await this.client.search(COLLECTION, {
      vector,
      limit,
      filter: framework
        ? { must: [{ key: 'framework', match: { value: framework } }] }
        : undefined,
      with_payload: true,
    });

    return result.map((r) => ({
      id: String(r.id),
      score: r.score,
      text: r.payload?.text as string,
      title: r.payload?.title as string,
      url: r.payload?.url as string,
      framework: r.payload?.framework as string,
      sectionPath: r.payload?.sectionPath as string,
      chunkIndex: r.payload?.chunkIndex as number,
    }));
  }
  async resetCollection() {
    try {
      await this.client.deleteCollection(COLLECTION);
      this.logger.log(`Deleted collection: ${COLLECTION}`);
    } catch {
      this.logger.warn('Collection did not exist, skipping delete');
    }
    await this.ensureCollection();
    this.logger.log(`Recreated collection: ${COLLECTION}`);
  }
}
