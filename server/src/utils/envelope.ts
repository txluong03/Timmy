import { Response } from 'express';

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function ok(res: Response, data: unknown, message?: string, status = 200) {
  return res.status(status).json({ success: true, data, message: message ?? null, errors: null });
}

export function paginated(
  res: Response,
  items: unknown[],
  meta: { page: number; limit: number; totalItems: number },
) {
  return ok(res, {
    items,
    meta: { ...meta, totalPages: Math.max(1, Math.ceil(meta.totalItems / meta.limit)) },
  });
}
