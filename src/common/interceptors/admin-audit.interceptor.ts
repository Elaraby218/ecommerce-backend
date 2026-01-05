import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminAuditInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const method = request.method;
    const url = request.url;

    // Only log write methods (POST, PUT, PATCH, DELETE) performed by Admins
    if (
      user?.role === 'ADMIN' &&
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)
    ) {
      return next.handle().pipe(
        tap(async (data) => {
          let targetId = 'unknown';
          let targetTable = 'unknown';

          // Simple heuristic to guess target table from URL
          if (url.includes('products')) targetTable = 'products';
          else if (url.includes('categories')) targetTable = 'categories';
          else if (url.includes('users')) targetTable = 'users';
          else if (url.includes('orders')) targetTable = 'orders';
          else if (url.includes('content')) targetTable = 'content';

          // Try to get ID from response (data) or params
          if (data && data.id) targetId = String(data.id);
          else if (request.params.id) targetId = request.params.id;

          await this.prisma.adminLog.create({
            data: {
              admin_id: user.id,
              action: `${method} ${url}`,
              target_table: targetTable,
              target_id: targetId,
            },
          });
        }),
      );
    }

    return next.handle();
  }
}
