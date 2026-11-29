import { Module } from '@nestjs/common';
import { ProductWriteGuard } from '../common/guards/product-write.guard';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductWriteGuard],
})
export class ProductsModule {}
