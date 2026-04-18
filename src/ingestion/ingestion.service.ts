import { Injectable, Logger } from '@nestjs/common';
import { FetchService } from './services/fetch/fetch.service';
import { ChunkService } from './services/chunk/chunk.service';
import { EmbeddingService } from './services/embedding/embedding.service';
import { VectorStoreService } from './services/vector-store/vector-store.service';

const SOURCES = {
  nestjs: [
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/first-steps.md',
      title: 'First Steps',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/controllers.md',
      title: 'Controllers',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/components.md',
      title: 'Providers',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/modules.md',
      title: 'Modules',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/middlewares.md',
      title: 'Middleware',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/exception-filters.md',
      title: 'Exception Filters',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/pipes.md',
      title: 'Pipes',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/guards.md',
      title: 'Guards',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/interceptors.md',
      title: 'Interceptors',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/custom-decorators.md',
      title: 'Custom Decorators',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/deployment.md',
      title: 'Deployment',
      framework: 'nestjs',
    },
    {
      url: 'https://raw.githubusercontent.com/nestjs/docs.nestjs.com/master/content/introduction.md',
      title: 'Introduction',
      framework: 'nestjs',
    },
  ],
  nextjs: [
    {
      url: 'https://raw.githubusercontent.com/vercel/next.js/canary/docs/01-app/01-getting-started/01-installation.mdx',
      title: 'Installation',
      framework: 'nextjs',
    },
    {
      url: 'https://raw.githubusercontent.com/vercel/next.js/canary/docs/01-app/02-building-your-application/01-routing/01-defining-routes.mdx',
      title: 'Routing',
      framework: 'nextjs',
    },
  ],
};

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly fetcher: FetchService,
    private readonly chunker: ChunkService,
    private readonly embedding: EmbeddingService,
    private readonly vectorStore: VectorStoreService,
  ) {}

  async ingest(framework: 'nestjs' | 'nextjs') {
    const sources = SOURCES[framework] ?? [];
    let total = 0;

    for (const source of sources) {
      try {
        const html = await this.fetcher.fetchHtml(source.url);
        const text = html.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '').trim(); 
        const chunks = this.chunker.split(text, source.title);

        const texts = chunks.map((c) => c.text);
        const vectors = await this.embedding.embedMany(texts);

        const points = chunks.map((chunk, i) => ({
          text: chunk.text,
          vector: vectors[i],
          payload: {
            framework: source.framework,
            title: source.title,
            url: source.url,
            sectionPath: chunk.sectionPath,
            chunkIndex: chunk.chunkIndex,
            text: chunk.text,
          },
        }));

        await this.vectorStore.upsert(points);
        total += points.length;
        this.logger.log(`Ingested ${points.length} chunks from ${source.url}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        this.logger.error(`Failed to ingest ${source.url}: ${message}`);
      }
    }

    return { framework, chunksIngested: total };
  }
}