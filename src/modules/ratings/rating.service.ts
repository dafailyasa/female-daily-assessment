import { DeleteResult, In, InsertResult, Repository, UpdateResult } from "typeorm";
import { RatingEntity } from "./rating.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Logger } from "@nestjs/common";

export class RatingService {
    private readonly logger = new Logger(RatingService.name);

  constructor(
    @InjectRepository(RatingEntity, 'ratingsConnection')
    private ratingRepository: Repository<RatingEntity>,
  ) {}

  async createRating(ratings: RatingEntity[]): Promise<InsertResult> {
    return await this.ratingRepository.insert(ratings); // research insert
  }

  async updateRatingByProductId(productId: number, ratingEntity: RatingEntity): Promise<UpdateResult> {
    return await this.ratingRepository.update({ productId}, ratingEntity);
  }

  async findRatingByProductId(productId: number): Promise<RatingEntity | null> {
    return await this.ratingRepository.findOne({
      where: {
        productId,
      },
    });
  }

  async findByRatingByProductIds(productIds: number[]): Promise<RatingEntity[]> {
    return await this.ratingRepository.find({
      where: {
        productId: In(productIds),
      },
      withDeleted: false,
    });
  }

  async softDeleteRatingByProductId(productId: number): Promise<DeleteResult> {
    return await this.ratingRepository.softDelete({ productId});
  }
}