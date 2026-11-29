# Form & Field — NestJS request-pipeline lab

This project is a small product-catalogue application migrated from a hand-written Node.js HTTP server to **NestJS 11 + TypeScript**. The existing HTML/Bootstrap storefront is retained. The API persists products to a local JSON file (no database server is required).

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm run start:dev
```

Open http://localhost:3000. For a production-style run:

```bash
npm run build
npm start
```

The API binds to `127.0.0.1`. Product data is stored in `data/store.json`; set `DB_PATH` to change the file path or use `:memory:` in tests. Set `PORT` to change the port.

## NestJS request lifecycle

For an API request, the configured lifecycle is:

1. **Express middleware** — `RequestContextMiddleware` creates a request ID, adds `X-Request-Id`, and logs the completed HTTP request.
2. **Guards** — `ProductWriteGuard` authorizes product mutations. Reads are public. Set `ADMIN_API_KEY` to require the matching `x-admin-key` header for POST/PUT/PATCH/DELETE; without it, local classroom writes remain enabled.
3. **Interceptors (before)** — `ResponseTimeInterceptor` starts a duration measurement.
4. **Pipes** — the global `ValidationPipe` transforms DTOs, strips no unexpected fields silently, and rejects unknown properties; `ParseNonEmptyIdPipe` validates route IDs.
5. **Controller** — `ProductsController` maps HTTP routes to application operations.
6. **Service / dependency injection** — `ProductsService` owns catalogue logic and JSON-file persistence.
7. **Interceptors (after)** — adds `X-Response-Time` and records handler duration.
8. **Exception filters** — `HttpExceptionFilter` normalizes thrown HTTP errors into a consistent JSON shape.

Nest's platform exception handling supplies the default response when an error occurs before the custom filter can serialize it.

## Product API

All API routes are prefixed with `/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/products` | List products |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Replace a product |
| PATCH | `/api/products/:id` | Update selected fields |
| DELETE | `/api/products/:id` | Delete a product |

Example create request:

```bash
curl -X POST http://localhost:3000/api/products \
  -H 'Content-Type: application/json' \
  -H 'x-admin-key: your-local-key' \
  -d '{"name":"Travel Bottle","description":"Reusable steel bottle","category":"Lifestyle","price":4000,"image":"images/bottle.svg"}'
```

DTO validation requires non-empty name, description, category, and a positive integer price. Image paths must refer to a local SVG beneath `images/`. Unknown request properties are rejected. Errors use this shape:

```json
{
  "statusCode": 400,
  "message": ["price must not be less than 1"],
  "path": "/api/products",
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

## Tests

- `npm test` runs the unit-test suite.
- `npm run test:e2e` runs HTTP-level request-pipeline tests.

The e2e tests cover request middleware headers, DTO validation, exception filtering, and the product read path. The original Node HTTP integration test is retained as a historical migration reference and is no longer the active test entry point.

## Scope and security notes

This is a teaching application, not a production commerce backend. It has no accounts, sessions, cart, checkout, orders, payment processing, or SQLite database. Older coursework notes may mention those features, but they are not implemented by the current storefront/API. The optional API key guard is a simple classroom demonstration, not a substitute for a full authentication/authorization system. Use HTTPS, a managed database, secret management, rate limiting, and a proper identity provider before public deployment.
