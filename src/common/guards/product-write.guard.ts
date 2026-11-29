import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

/**
 * Optional classroom write protection.
 * Set ADMIN_API_KEY to require x-admin-key for product mutations.
 * Reads remain public; when unset, writes remain open for local lab exercises.
 */
@Injectable()
export class ProductWriteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.ADMIN_API_KEY;
    if (!expected) return true;

    const request = context.switchToHttp().getRequest();
    const supplied = request.headers['x-admin-key'];
    if (typeof supplied !== 'string' || supplied !== expected) {
      throw new UnauthorizedException('A valid x-admin-key header is required.');
    }
    return true;
  }
}
