import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class DocumentChunk {
  @Field(() => ID)
  id!: string;

  @Field()
  text!: string;

  @Field()
  title!: string;

  @Field()
  url!: string;

  @Field()
  framework!: string;

  @Field()
  sectionPath!: string;

  @Field(() => Int)
  chunkIndex!: number;

  @Field(() => Number)
  score!: number;
}