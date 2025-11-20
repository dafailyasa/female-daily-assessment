import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from './config/configuration';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RatingEntity } from './modules/ratings/rating.entity';
import { ProductEntity } from './modules/products/product.entity';
import { ProductModule } from './modules/products/product.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000,        
      limit: 10,
    }]),
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
    // database product connection
    TypeOrmModule.forRootAsync({
      name: 'productsConnection',
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('mysql.products.host'),
        port: configService.get('mysql.products.port'),
        username: configService.get('mysql.products.user'),
        password: configService.get('mysql.products.password'),
        database: configService.get('mysql.products.database'),
        entities: [ ProductEntity ],
        synchronize: true,
      }),
    }),
    // database rating connection
    TypeOrmModule.forRootAsync({
      name: 'ratingsConnection',
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('mysql.ratings.host'),
        port: configService.get('mysql.ratings.port'),
        username: configService.get('mysql.ratings.user'),
        password: configService.get('mysql.ratings.password'),
        database: configService.get('mysql.ratings.database'),
        entities: [ RatingEntity ],
        synchronize: true,
      }),
    }),
    ProductModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
