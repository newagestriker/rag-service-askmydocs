import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class SearchDocumentsInput {
  @Field()
  query!: string;

  @Field({ nullable: true })
  framework?: string;

  @Field({ nullable: true, defaultValue: 5 })
  limit?: number;
}