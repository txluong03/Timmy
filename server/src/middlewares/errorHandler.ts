import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/envelope';
import { logger } from '../lib/logger';

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    data: null,
    message: 'Không tìm thấy endpoint',
    errors: [{ field: 'path', message: `${req.method} ${req.path} không tồn tại` }],
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      success: false,
      data: null,
      message: err.message,
      errors: [{ field: err.code, message: err.message }],
    });
  }

  logger.error('Unhandled error', { err: err instanceof Error ? err.stack : err });
  return res.status(500).json({
    success: false,
    data: null,
    message: 'Đã xảy ra lỗi phía máy chủ',
    errors: [{ field: 'server', message: 'Internal Server Error' }],
  });
}
