import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RatingEntity } from '../ratings/rating.entity';
import { RatingService } from './rating.service';


@Module({
  imports: [
    TypeOrmModule.forFeature([RatingEntity], 'ratingsConnection'),
  ],
  providers: [ RatingService ],
  exports: [ RatingService ]
})
export class RatingModule {}