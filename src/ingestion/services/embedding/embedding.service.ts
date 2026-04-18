import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class EmbeddingService {
  private readonly ollamaUrl: string;
  private readonly model: string;

  constructor(private config: ConfigService) {
    this.ollamaUrl = this.config.get<string>('OLLAMA_URL', 'http://localhost:11434');
    this.model = this.config.get<string>('OLLAMA_EMBED_MODEL', 'nomic-embed-text');
  }

  async embed(text: string): Promise<number[]> {
    const response = await axios.post(`${this.ollamaUrl}/api/embed`, {
      model: this.model,
      input: text,
    });
    return response.data.embeddings[0];
  }

  async embedMany(texts: string[]): Promise<number[][]> {
    const response = await axios.post(`${this.ollamaUrl}/api/embed`, {
      model: this.model,
      input: texts,
    });
    return response.data.embeddings;
  }
}