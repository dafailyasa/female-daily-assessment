import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { ProductEntity } from "./product.entity";
import { DataSource, In, IsNull, Like, Not, Repository } from "typeorm";
import { HttpService } from "@nestjs/axios";
import { BadRequestException, InternalServerErrorException, Logger, NotFoundException } from "@nestjs/common";
import { firstValueFrom } from "rxjs";
import { ExternalProduct } from "src/common/interfaces/product";
import { ConfigService } from "@nestjs/config";
import { RatingEntity } from "../ratings/rating.entity";
import { RatingService } from "../ratings/rating.service";
import { QueryProductDto } from "./dtos/query-product.dto";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";

export class ProductService {
    private readonly logger = new Logger(ProductService.name);

  constructor(
    @InjectRepository(ProductEntity, 'productsConnection')
    private productRepository: Repository<ProductEntity>,
    private ratingService: RatingService,
    private httpService: HttpService,
    private configService: ConfigService,
    @InjectDataSource('productsConnection')
    private readonly productDataSource: DataSource,
    @InjectDataSource('ratingsConnection')
    private readonly ratingDataSource: DataSource,
  ) {}

  private async fetchExternalProducts(): Promise<ExternalProduct[]> {
    const baseUrl = this.configService.get<string>('externalApi.baseUrl');
    if (!baseUrl) {
      this.logger.error('Base Url was empty. Please check the configuration.');
      throw new InternalServerErrorException('Base Url was empty. Please check the configuration.');
    }

    const res = await firstValueFrom(
        this.httpService.get<ExternalProduct[]>( `${baseUrl}/products`)
    );

    return res.data;
  }


  async fetchProducts(){
    const products = await this.fetchExternalProducts();
    this.logger.log(`Fetched ${products.length} new products from external API`);


    // find by names
    const existProductName = await this.productRepository.find({
      where: {
        name: In(products.map((product) => product.title)),
      },
      withDeleted: false
    });
  
    // filtering products exist on db and map to entity
    const filteredProducts = products.filter((product) => !existProductName.some((existProduct) => existProduct.name == product.title));

    if (filteredProducts.length === 0) {
      this.logger.log('No new products to insert, Already synchronized');
      return {
        count: filteredProducts.length,
        data: [],
      }
    }

    // mapping the data in to entity to insert many 
    const productEntities: ProductEntity[] = [];
    const RatingEntities: RatingEntity[] = []
    filteredProducts.forEach((product) => {
      productEntities.push({
        productId: product.id,
        name: product.title,
        price: product.price,
      });

      RatingEntities.push({
        productId: product.id,
        rate: product.rating.rate,
        count: product.rating.count,
      });
    });

    await this.createManyProductAndRating(productEntities, RatingEntities);

    return {
      newProducts: filteredProducts.length,
      data: filteredProducts,
    };
  }


  private async createManyProductAndRating(products: ProductEntity[], ratings: RatingEntity[]) {
    const productQueryRunner = this.productDataSource.createQueryRunner();
    const ratingQueryRunner = this.ratingDataSource.createQueryRunner();

    await productQueryRunner.connect();
    await ratingQueryRunner.connect();

    await productQueryRunner.startTransaction();
    await ratingQueryRunner.startTransaction();

    try {
      await productQueryRunner.manager.insert(ProductEntity, products);
      await ratingQueryRunner.manager.insert(RatingEntity, ratings);

      await productQueryRunner.commitTransaction();
      await ratingQueryRunner.commitTransaction();
    } catch (error) {
      await productQueryRunner.rollbackTransaction();
      await ratingQueryRunner.rollbackTransaction();
      throw error;
    } finally {
      await productQueryRunner.release();
      await ratingQueryRunner.release();
    }
  }


  async findAll(query: QueryProductDto) {
    const { page = 1, limit = 10, search = null } = query;
    const skip = (page - 1) * limit;

    const [ products, total ] = await this.productRepository.findAndCount({
      ...(search
        ? {
            where: {
              name: Like(`%${search}%`),
            },
          }
        : {}),
      take: limit,
      skip: skip,
      withDeleted: false,
    });

    const totalPages = Math.ceil(total / limit);

    const ratings = await this.ratingService.findByRatingByProductIds(products.map((product) => product.productId));
    const ratingsMap = new Map(
      ratings.map((r) => [r.productId, r])
    );

    const mappedDataProducts = products.map((product) => ({
      ...product,
      rating: ratingsMap.get(product.productId) || null,
    }));

    return {
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
      data: mappedDataProducts,
    };
  }

  async findProductByUuid(uuid: string) {
    const product = await this.productRepository.findOne({
      where: {
        id: uuid,
      },
    });

    if(!product) {
      throw new NotFoundException(`Product with ID ${uuid} not found`);
    }

    const rating = await this.ratingService.findRatingByProductId(product.productId);
    return {
      ...product,
      rating,
    };
  }

  async deleteProduct(uuid: string): Promise<void> {
    const product = await this.productRepository.findOne({
      where: {
        id: uuid,
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${uuid} not found`);
    }

    const res = await this.productRepository.softDelete(uuid);
    if(res.affected !== 0) {
      await this.ratingService.softDeleteRatingByProductId(product.productId);
    }

    return;
  }


  async createProduct(req: CreateProductDto): Promise<ProductEntity> {
    const existName = await this.productRepository.findOne({
      where: {
        name: req.name,
      },
    });

    if(existName) {
      throw new BadRequestException(`Product with name ${req.name} already exist`);
    }

    const latestProduct = await this.productRepository.findOne({
      where: {
        productId: Not(IsNull()),
      },
      order: {
        productId: 'DESC',
      },
    });

    const latestId = latestProduct?.productId ? +latestProduct.productId + 1 : 1;

    const product = await this.productRepository.save({
      name: req.name,
      price: req.price,
      productId: latestId,
    });

    return product;
  }

  async updateProduct(req: UpdateProductDto, uuid: string): Promise<ProductEntity | null> {
    const product = await this.productRepository.findOne({
      where: {
        id: uuid,
      },
    });

    if(!product) {
      throw new NotFoundException(`Product with ID ${uuid} not found`); // notfound
    }

    const existName = await this.productRepository.findOne({
      where: { name: req.name },
    });

    if (existName && existName.id !== uuid) {
      throw new BadRequestException(
        `Product with name "${req.name}" already exists`
      );
    }


    await this.productRepository.update(uuid, {
      name: req.name,
      price: req.price,
    });

    return await this.productRepository.findOne({
      where: {
        id: uuid,
      },
    });
  }
}