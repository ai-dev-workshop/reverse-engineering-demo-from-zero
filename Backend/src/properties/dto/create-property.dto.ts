import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsInt,
  Min,
  IsOptional,
  IsPositive,
} from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty({ message: 'Image is required.' })
  image: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  county: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsInt({ message: 'The number of rooms must be an integer.' })
  @Min(0)
  rooms: number;

  @IsInt()
  @Min(0)
  garage: number;

  @IsInt()
  @Min(0)
  bathrooms: number;

  @IsInt()
  @Min(0)
  bedrooms: number;

  @IsNumber({}, { message: 'Squaremeter must be a number.' })
  @Min(0)
  squaremeter: number;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsNumber()
  @IsPositive({ message: 'The price must be a positive number.' })
  price: number;

  @IsString()
  @IsOptional()
  description: string;

  @IsString()
  @IsOptional()
  agent: string;
}
