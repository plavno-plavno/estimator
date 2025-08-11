import { Request, Response, NextFunction } from 'express';
import { Logger } from '../services/logger';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

export class ValidationError extends Error implements ApiError {
  statusCode = 400;
  code = 'VALIDATION_ERROR';
  
  constructor(message: string, public details?: unknown) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error implements ApiError {
  statusCode = 404;
  code = 'NOT_FOUND';
  
  constructor(message: string = 'Resource not found') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class InternalServerError extends Error implements ApiError {
  statusCode = 500;
  code = 'INTERNAL_SERVER_ERROR';
  
  constructor(message: string = 'Internal server error', public details?: unknown) {
    super(message);
    this.name = 'InternalServerError';
  }
}

export class ServiceUnavailableError extends Error implements ApiError {
  statusCode = 503;
  code = 'SERVICE_UNAVAILABLE';
  
  constructor(message: string = 'Service temporarily unavailable') {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}

export function errorHandler(
  error: ApiError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const statusCode = (error as ApiError).statusCode || 500;
  const code = (error as ApiError).code || 'UNKNOWN_ERROR';
  
  Logger.error('API Error occurred', error, {
    path: req.path,
    method: req.method,
    statusCode,
    code,
    userAgent: req.get('User-Agent'),
    ip: req.ip,
    body: req.body,
    query: req.query,
  });

  const errorResponse: any = {
    error: {
      message: error.message,
      code,
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    },
  };

  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = error.stack;
    errorResponse.error.details = (error as ApiError).details;
  }

  if (statusCode >= 500) {
    errorResponse.error.requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  }

  res.status(statusCode).json(errorResponse);
}

export function notFoundHandler(req: Request, res: Response, next: NextFunction): void {
  const error = new NotFoundError(`Route ${req.method} ${req.path} not found`);
  next(error);
}

export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}