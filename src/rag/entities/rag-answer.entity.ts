import { Field, ObjectType } from '@nestjs/graphql';
import { RagSource } from './rag-source.entity';

@ObjectType()
export class RagAnswer {
  @Field()
  answer!: string;

  @Field(() => [RagSource])
  sources!: RagSource[];
}