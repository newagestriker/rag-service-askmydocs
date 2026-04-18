import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { EmbeddingService } from 'src/ingestion/services/embedding/embedding.service';
import { VectorStoreService } from 'src/ingestion/services/vector-store/vector-store.service';
import { AskRagInput } from './dto/ask-rag.input';

@Injectable()
export class RagService {
  private readonly ollamaUrl: string;
  private readonly chatModel: string;

  constructor(
    private readonly config: ConfigService,
    private readonly embedding: EmbeddingService,
    private readonly vectorStore: VectorStoreService,
  ) {
    this.ollamaUrl = this.config.get<string>('OLLAMA_URL', 'http://localhost:11434');
    this.chatModel = this.config.get<string>('OLLAMA_CHAT_MODEL', 'tinyllama');
  }

  async ask(input: AskRagInput) {
    const { question, framework, limit = 4 } = input;

    const questionVector = await this.embedding.embed(question);
   const sources = (await this.vectorStore.search(questionVector, { framework, limit }))
    .filter((s) => s.score >= 0.45);

    const context = sources
      .map(
        (s, i) =>
          `[Source ${i + 1}]\nTitle: ${s.title}\nURL: ${s.url}\nContent: ${s.text}`,
      )
      .join('\n\n');

    const prompt = `
You are a helpful assistant answering questions using only the provided context.

Rules:
- Answer only from the context below.
- If the context is insufficient, say you do not have enough information.
- Be concise and accurate.
- Mention the most relevant sources naturally.

Context:
${context}

Question:
${question}

Answer:
    `.trim();

    const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
      model: this.chatModel,
      prompt,
      stream: false,
      options: {
        temperature: 0.2,
        num_predict: 300,
      },
    });

    return {
      answer: response.data.response?.trim() ?? '',
      sources,
    };
  }
}