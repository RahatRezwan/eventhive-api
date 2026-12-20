import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from '../config';
import type { UserRole } from '../types';
import AppError from '../utils/AppError';

const auth = (...roles: UserRole[]) => {
   return (req: Request, res: Response, next: NextFunction) => {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
         throw new AppError(401, 'Unauthorized access. No token provided.');
      }

      const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

      if (!token) {
         throw new AppError(401, 'Unauthorized access. Invalid token.');
      }

      let decoded: JwtPayload;

      try {
         decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
      } catch (error) {
         throw new AppError(401, 'Unauthorized access. Invalid or expired token.');
      }

      if (roles.length && !roles.includes(decoded.role)) {
         throw new AppError(403, 'Forbidden access. You do not have permission to do this.');
      }

      req.user = {
         id: decoded.id,
         role: decoded.role,
      };

      next();
   };
};

export default auth;
