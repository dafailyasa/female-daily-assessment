import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, Req, Res, UseGuards } from "@nestjs/common";
import { ProductService } from "./product.service";
import { Response } from "express";
import { Messages } from "src/common/constants/messages.constant";
import { AuthGuard } from "src/common/guard/auth.guard";
import { QueryProductDto } from "./dtos/query-product.dto";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  
  /**
   * Fetch products from external API and save to database
   * GET /product/fetch
  */
  @Get('fetch')
  async fetchProducts(@Res() res: Response) {
    const data = await this.productService.fetchProducts();
    return res.status(HttpStatus.OK).json({ message: Messages.ProductFetchSuccess, data });
  }

  /**
   * Get single product by ID
   * GET /product/:id
   */
  @Get(':id')
  async findOne(@Param('id') uuid: string, @Res() res: Response) {
    const data = await this.productService.findProductByUuid(uuid);
    return res.status(HttpStatus.OK).json({ message: Messages.ProductGet, data });
  }

  /**
   * delete single product by ID
   * DELETE /product/:id
   */
  @Delete(':id')
  @UseGuards(AuthGuard)
  async remove(@Param('id') uuid: string, @Res() res: Response) {
    await this.productService.deleteProduct(uuid)
    return res.status(HttpStatus.OK).json({ message: Messages.ProductDeleted })
  }
  

  /**
   * delete single product by ID
   * DELETE /product/:id
   */
  @Put(':id')
  async update(@Param('id') uuid: string,@Body() body: UpdateProductDto, @Res() res: Response) {
    const data = await this.productService.updateProduct(body, uuid)
    return res.status(HttpStatus.OK).json({ message: Messages.ProductUpdated, data })
  }

  /** 
   * Get all products with pagination
   * GET /product?page=1&limit=10&search="product"
   */
  @Get()
  async findAll(@Query() query: QueryProductDto, @Res() res: Response) {
    const data = await this.productService.findAll(query);
    return res.status(HttpStatus.OK).json({ message: Messages.ProductGet, ...data })
  }

  /**
   * Create a new product
   * POST /product
   */
  @Post()
  async create(@Body() body: CreateProductDto, @Res() res: Response) {
    const data = await this.productService.createProduct(body);

    return res.status(HttpStatus.OK).json({ message: Messages.ProductCreated, data })
  }
}