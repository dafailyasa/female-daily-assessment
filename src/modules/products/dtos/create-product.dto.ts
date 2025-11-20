import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { IsUniqueProductName } from 'src/common/decorator/unique-product-name.decorator';

export class CreateProductDto {

  @IsNotEmpty({ message: 'Product name is required' })
  @IsString({ message: 'Product name must be a string' })
//   @IsUniqueProductName({ message: 'Product name already exists' })
  name: string;

  @IsNotEmpty({ message: 'Price is required' })
  @IsNumber({}, { message: 'Price must be a number' })
  @Min(0, { message: 'Price must be greater than or equal to 0' })
  price: number;
}