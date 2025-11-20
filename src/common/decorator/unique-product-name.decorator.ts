import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from 'src/modules/products/product.entity';

@ValidatorConstraint({ async: true })
@Injectable()
export class IsUniqueProductNameConstraint implements ValidatorConstraintInterface {

  constructor(  
    @InjectRepository(ProductEntity, 'productsConnection')
    private readonly productRepository: Repository<ProductEntity>
) {}

  async validate(name: string, args: ValidationArguments): Promise<boolean> {
    if (!name) {
      return false;
    }

    const object = args.object as any;
    const existingProduct = await this.productRepository.findOne({
        where: {
            name,
        }
    });

    // If no product found, name is unique
    if (!existingProduct) {
      return true;
    }

    // If updating and the found product is the same as the one being updated
    if (object.id && existingProduct.id === object.id) {
      return true;
    }

    // Name already exists for a different product
    return false;
  }

  defaultMessage(): string {
    return 'Product name already exists';
  }
}

export function IsUniqueProductName(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsUniqueProductNameConstraint,
    });
  };
}