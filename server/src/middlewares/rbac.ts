import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/envelope';

/** Chỉ cho phép các role được liệt kê gọi endpoint này. Phải đứng sau requireAuth. */
export function requireRole(...roles: Array<'admin' | 'customer'>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Thiếu thông tin xác thực');
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện hành động này');
    }
    next();
  };
}
