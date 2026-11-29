import {
  Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards,
} from '@nestjs/common';
import { ParseNonEmptyIdPipe } from '../common/pipes/parse-non-empty-id.pipe';
import { ProductWriteGuard } from '../common/guards/product-write.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  findAll() { return this.products.findAll(); }

  @Get(':id')
  findOne(@Param('id', ParseNonEmptyIdPipe) id: string) {
    return this.products.findOne(id);
  }

  @Post()
  @UseGuards(ProductWriteGuard)
  create(@Body() dto: CreateProductDto) { return this.products.create(dto); }

  @Put(':id')
  @UseGuards(ProductWriteGuard)
  replace(@Param('id', ParseNonEmptyIdPipe) id: string, @Body() dto: CreateProductDto) {
    return this.products.replace(id, dto);
  }

  @Patch(':id')
  @UseGuards(ProductWriteGuard)
  update(@Param('id', ParseNonEmptyIdPipe) id: string, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(ProductWriteGuard)
  remove(@Param('id', ParseNonEmptyIdPipe) id: string) {
    return this.products.remove(id);
  }
}
