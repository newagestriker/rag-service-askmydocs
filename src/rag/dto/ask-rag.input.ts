import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class AskRagInput {
  @Field()
  question!: string;

  @Field({ nullable: true })
  framework?: string;

  @Field(() => Int, { nullable: true, defaultValue: 4 })
  limit?: number;
}