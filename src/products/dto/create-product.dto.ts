import { IsInt, IsNotEmpty, IsString, Max, Min, MaxLength, Matches } from 'class-validator';

export class CreateProductDto {
  @IsString() @IsNotEmpty() @MaxLength(100)
  name!: string;

  @IsString() @IsNotEmpty() @MaxLength(500)
  description!: string;

  @IsString() @IsNotEmpty() @MaxLength(60)
  category!: string;

  @IsInt() @Min(1) @Max(100000000)
  price!: number;

  @IsString() @IsNotEmpty() @MaxLength(200)
  @Matches(/^images\/[a-zA-Z0-9_-]+\.svg$/, { message: 'image must be a local SVG path under images/.' })
  image!: string;
}
