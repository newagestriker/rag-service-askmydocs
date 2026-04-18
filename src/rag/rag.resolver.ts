import { Args, Mutation, Resolver } from '@nestjs/graphql';
import { RagService } from './rag.service';
import { RagAnswer } from './entities/rag-answer.entity';
import { AskRagInput } from './dto/ask-rag.input';

@Resolver(() => RagAnswer)
export class RagResolver {
  constructor(private readonly ragService: RagService) {}

  @Mutation(() => RagAnswer, { name: 'askRag' })
  askRag(@Args('input') input: AskRagInput) {
    return this.ragService.ask(input);
  }
}
