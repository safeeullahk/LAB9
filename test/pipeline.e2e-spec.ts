import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { ResponseTimeInterceptor } from '../src/common/interceptors/response-time.interceptor';
import { RequestContextMiddleware } from '../src/common/middleware/request-context.middleware';

describe('NestJS request pipeline (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DB_PATH = ':memory:';
    delete process.env.ADMIN_API_KEY;
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    const requestContext = new RequestContextMiddleware();
    app.use(requestContext.use.bind(requestContext));
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true, forbidNonWhitelisted: true, transform: true,
    }));
    app.useGlobalFilters(new HttpExceptionFilter());
    app.useGlobalInterceptors(new ResponseTimeInterceptor());
    await app.init();
  });

  afterAll(async () => {
    delete process.env.ADMIN_API_KEY;
    await app.close();
  });

  it('runs middleware, controller, service and returns timing/request headers', async () => {
    const response = await request(app.getHttpServer()).get('/api/products').expect(200);
    expect(response.body).toHaveLength(4);
    expect(response.headers['x-request-id']).toBeDefined();
    expect(response.headers['x-response-time']).toMatch(/^\d+ms$/);
  });

  it('validates DTO input before the controller executes', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/products')
      .send({ name: '', price: -2, unexpected: true })
      .expect(400);
    expect(response.body.statusCode).toBe(400);
    expect(response.body.path).toBe('/api/products');
  });

  it('enforces the optional write guard when an API key is configured', async () => {
    process.env.ADMIN_API_KEY = 'test-secret';
    const payload = {
      name: 'Guard test', description: 'A guarded test product',
      category: 'Testing', price: 300, image: 'images/bottle.svg',
    };
    await request(app.getHttpServer()).post('/api/products').send(payload).expect(401);
    await request(app.getHttpServer())
      .post('/api/products')
      .set('x-admin-key', 'test-secret')
      .send(payload)
      .expect(201);
    delete process.env.ADMIN_API_KEY;
  });

  it('returns a filtered 404 for unknown product ids', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/products/not-a-product')
      .expect(404);
    expect(response.body.message).toBe('Product not found.');
  });
});
