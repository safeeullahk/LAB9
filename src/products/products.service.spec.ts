import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(() => {
    process.env.DB_PATH = ':memory:';
    service = new ProductsService();
  });

  it('starts with the four seeded products', () => {
    expect(service.findAll()).toHaveLength(4);
  });

  it('creates, updates, reads and deletes a product', () => {
    const created = service.create({
      name: 'Test item',
      description: 'Unit test item',
      category: 'Testing',
      price: 500,
      image: 'images/bottle.svg',
    });
    expect(service.findOne(created.id).name).toBe('Test item');
    expect(service.update(created.id, { price: 700 }).price).toBe(700);
    service.remove(created.id);
    expect(() => service.findOne(created.id)).toThrow('Product not found.');
  });
});
