import type { NextFunction, Request, Response } from 'express';
import type { ZodObject } from 'zod';

const validateRequest = (schema: ZodObject) => {
   return (req: Request, res: Response, next: NextFunction) => {
      req.body = schema.parse(req.body || {});
      next();
   };
};

export default validateRequest;
