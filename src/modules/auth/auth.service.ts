import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { pool } from '../../db';
import config from '../../config';
import AppError from '../../utils/AppError';
import type { ILoginPayload, ISignupPayload } from './auth.interface';

const signupUserIntoDB = async (payload: ISignupPayload) => {
   const { name, email, password, role } = payload;

   const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);

   if (existingUser.rows.length > 0) {
      throw new AppError(409, 'Email is already registered');
   }

   const hashedPassword = await bcrypt.hash(password, 10);

   const result = await pool.query(
      `
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at, updated_at
      `,
      [name, email, hashedPassword, role || 'attendee'],
   );

   return result.rows[0];
};

const loginUserFromDB = async (payload: ILoginPayload) => {
   const { email, password } = payload;

   const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
   const user = result.rows[0];

   if (!user) {
      throw new AppError(401, 'Invalid email or password');
   }

   const isPasswordMatched = await bcrypt.compare(password, user.password);

   if (!isPasswordMatched) {
      throw new AppError(401, 'Invalid email or password');
   }

   const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
   } as SignOptions);

   return {
      token,
      user: {
         id: user.id,
         name: user.name,
         email: user.email,
         role: user.role,
      },
   };
};

export const authService = {
   signupUserIntoDB,
   loginUserFromDB,
};
