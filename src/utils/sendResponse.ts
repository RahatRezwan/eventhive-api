import type { Response } from 'express';

type TResponse = {
   statusCode: number;
   message: string;
   data: unknown;
};

const sendResponse = (res: Response, payload: TResponse) => {
   res.status(payload.statusCode).json({
      success: true,
      message: payload.message,
      data: payload.data,
   });
};

export default sendResponse;
