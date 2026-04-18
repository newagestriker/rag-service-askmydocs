import { Injectable } from '@nestjs/common';

export interface TextChunk {
  text: string;
  sectionPath: string;
  chunkIndex: number;
}

const MAX_CHUNK_SIZE = 900;

@Injectable()
export class ChunkService {
  split(content: string, title: string): TextChunk[] {
    const sections = content.split(/\n#{1,3} /);
    const chunks: TextChunk[] = [];

    for (const section of sections) {
      const lines = section.trim().split('\n');
      const heading = lines[0] ?? title;
      const body = lines.slice(1).join('\n').trim();

      if (!body) continue;

      // Split large sections into smaller chunks
      const words = body.split(' ');
      let current = '';
      let index = 0;

      for (const word of words) {
        if ((current + ' ' + word).trim().length > MAX_CHUNK_SIZE) {
          chunks.push({ text: current.trim(), sectionPath: heading, chunkIndex: index++ });
          current = word;
        } else {
          current = current ? `${current} ${word}` : word;
        }
      }
      if (current.trim()) {
        chunks.push({ text: current.trim(), sectionPath: heading, chunkIndex: index });
      }
    }

    return chunks;
  }
}