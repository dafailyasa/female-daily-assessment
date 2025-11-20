import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './product.entity';
import { ProductService } from './product.service';
import { HttpModule } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { ProductController } from './product.controller';
import { RatingModule } from '../ratings/ratings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductEntity], 'productsConnection'),
    HttpModule.register({ timeout: 3000 }),
    RatingModule,
  ],
  controllers: [ProductController],
  providers: [
    ProductService,
    ConfigService,
  ],
  exports: [
    ProductService,
  ]
})
export class ProductModule {}