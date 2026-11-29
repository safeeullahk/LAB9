import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseNonEmptyIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const id = value?.trim();
    if (!id || id.length > 100 || /[\\/]/.test(id)) {
      throw new BadRequestException('Product id must be a non-empty path-safe string.');
    }
    return id;
  }
}
