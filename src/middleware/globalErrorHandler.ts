import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import AppError from '../utils/AppError';

const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
   if (err instanceof ZodError) {
      return res.status(400).json({
         success: false,
         message: 'Validation Error',
         errors: err.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
         })),
      });
   }

   if (err instanceof AppError) {
      return res.status(err.statusCode).json({
         success: false,
         message: err.message,
      });
   }

   if (err.code === '23505') {
      return res.status(409).json({
         success: false,
         message: 'Duplicate value already exists',
      });
   }

   if (err.code === '23514' || err.code?.startsWith('22')) {
      return res.status(400).json({
         success: false,
         message: 'Invalid data provided',
      });
   }

   if (err.type === 'entity.parse.failed') {
      return res.status(400).json({
         success: false,
         message: 'Invalid JSON body',
      });
   }

   console.log(err);

   res.status(500).json({
      success: false,
      message: 'Internal Server Error',
   });
};

export default globalErrorHandler;
