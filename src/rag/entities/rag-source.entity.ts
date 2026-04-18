import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class RagSource {
  @Field()
  title!: string;

  @Field()
  text!: string;

  @Field()
  url!: string;

  @Field(() => Float)
  score!: number;
}