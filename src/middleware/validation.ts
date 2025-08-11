import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { Logger } from '../services/logger';

export const ProjectRequirementsSchema = z.object({
  description: z.string().min(10, 'Description must be at least 10 characters'),
  projectName: z.string().optional(),
  projectType: z.string().optional(),
  constraints: z.array(z.string()).optional(),
  targetAudience: z.string().optional(),
  businessObjectives: z.array(z.string()).optional(),
});

export const EvaluationRequestSchema = z.object({
  requirements: ProjectRequirementsSchema,
  options: z.object({
    audienceType: z.enum(['technical', 'business', 'mixed']).optional(),
    teamSize: z.number().min(1).max(50).optional(),
    timelineConstraints: z.string().optional(),
    sheetId: z.string().optional(),
  }).optional(),
});

export function validateRequest<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        Logger.warn('Request validation failed', {
          path: req.path,
          method: req.method,
          errors: errorMessages,
          body: req.body,
        });

        res.status(400).json({
          error: 'Validation failed',
          details: errorMessages,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      Logger.error('Unexpected validation error', error, {
        path: req.path,
        method: req.method,
      });

      res.status(500).json({
        error: 'Internal server error during validation',
        timestamp: new Date().toISOString(),
      });
    }
  };
}

export function validateQueryParams<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.query);
      req.query = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        Logger.warn('Query parameter validation failed', {
          path: req.path,
          method: req.method,
          errors: errorMessages,
          query: req.query,
        });

        res.status(400).json({
          error: 'Query parameter validation failed',
          details: errorMessages,
          timestamp: new Date().toISOString(),
        });
        return;
      }

      Logger.error('Unexpected query validation error', error, {
        path: req.path,
        method: req.method,
      });

      res.status(500).json({
        error: 'Internal server error during query validation',
        timestamp: new Date().toISOString(),
      });
    }
  };
}