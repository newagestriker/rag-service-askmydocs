import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class IngestionResult {
  @Field()
  framework!: string;

  @Field(() => Int)
  chunksIngested!: number;
}

