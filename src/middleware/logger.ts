import type { NextFunction, Request, Response } from 'express';

const logger = (req: Request, res: Response, next: NextFunction) => {
   console.log(`Method: ${req.method} | URL: ${req.originalUrl} | Time: ${new Date().toISOString()}`);
   next();
};

export default logger;
