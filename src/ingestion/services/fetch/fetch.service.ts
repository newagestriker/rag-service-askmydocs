import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class FetchService {
  private readonly logger = new Logger(FetchService.name);

  async fetchHtml(url: string): Promise<string> {
    this.logger.log(`Fetching: ${url}`);
    const res = await axios.get<string>(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
      },
      timeout: 15000,
    });
    return res.data;
  }
}