import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

export interface Product extends CreateProductDto { id: string }

const SEED: Product[] = [
  { id: 'headphones', name: 'Studio Headphones', description: 'Over-ear comfort, rich sound, and a foldable design.', category: 'Audio', price: 12900, image: 'images/headphones.svg' },
  { id: 'backpack', name: 'Everyday Backpack', description: 'A lightweight carry with a padded laptop sleeve.', category: 'Carry', price: 8500, image: 'images/backpack.svg' },
  { id: 'lamp', name: 'Arc Desk Lamp', description: 'Warm light for focused evenings and quiet reading.', category: 'Workspace', price: 6200, image: 'images/lamp.svg' },
  { id: 'bottle', name: 'Daily Steel Bottle', description: 'Reusable stainless steel for everyday adventures.', category: 'Lifestyle', price: 3400, image: 'images/bottle.svg' },
];

@Injectable()
export class ProductsService {
  private readonly file = process.env.DB_PATH || join(process.cwd(), 'data', 'store.json');
  private products: Product[] = this.load();

  private load(): Product[] {
    if (this.file === ':memory:') return [...SEED];
    try {
      const parsed = JSON.parse(readFileSync(this.file, 'utf8'));
      if (Array.isArray(parsed.products)) return parsed.products;
    } catch { /* create a fresh seed file below */ }
    return [...SEED];
  }

  private persist() {
    if (this.file === ':memory:') return;
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(this.file, JSON.stringify({ products: this.products }, null, 2));
  }

  findAll() { return this.products; }

  findOne(id: string) {
    const product = this.products.find(item => item.id === id);
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  create(dto: CreateProductDto) {
    const product: Product = { ...dto, id: randomUUID() };
    this.products.push(product);
    this.persist();
    return product;
  }

  replace(id: string, dto: CreateProductDto) {
    this.findOne(id);
    const product: Product = { ...dto, id };
    this.products = this.products.map(item => item.id === id ? product : item);
    this.persist();
    return product;
  }

  update(id: string, dto: UpdateProductDto) {
    const existing = this.findOne(id);
    const product = { ...existing, ...dto, id };
    this.products = this.products.map(item => item.id === id ? product : item);
    this.persist();
    return product;
  }

  remove(id: string) {
    this.findOne(id);
    this.products = this.products.filter(item => item.id !== id);
    this.persist();
    return { message: 'Product deleted.' };
  }
}
