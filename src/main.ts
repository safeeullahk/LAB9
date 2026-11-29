import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  // Preserve the existing static storefront without exposing source or data files.
  const root = process.cwd();
  const staticFiles = new Set([
    'index.html', 'cart.html', 'login.html', 'signup.html',
    'checkout.html', 'confirmation.html', 'app.js',
  ]);
  app.use((req: any, res: any, next: () => void) => {
    if (req.path.startsWith('/api/')) return next();
    const requested = decodeURIComponent(req.path).replace(/^\/+/, '') || 'index.html';
    const isImage = /^images\/[a-zA-Z0-9_-]+\.svg$/.test(requested);
    const isBootstrap = requested === 'assets/bootstrap/bootstrap.min.css';
    if (!staticFiles.has(requested) && !isImage && !isBootstrap) return next();
    const file = isBootstrap
      ? resolve(root, '..', 'assets', 'bootstrap', 'bootstrap.min.css')
      : resolve(root, requested);
    if (!file.startsWith(root + sep) && !isBootstrap) return res.status(404).end();
    if (!existsSync(file)) return res.status(404).json({ error: 'Not found.' });
    return res.sendFile(file);
  });

  await app.listen(Number(process.env.PORT) || 3000, '127.0.0.1');
  console.log(`Form & Field API listening on http://localhost:${process.env.PORT || 3000}`);
}

bootstrap();
