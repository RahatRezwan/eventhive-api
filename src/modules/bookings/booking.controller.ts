import type { Request, Response } from 'express';
import AppError from '../../utils/AppError';
import sendResponse from '../../utils/sendResponse';
import { bookingService } from './booking.service';

const createBooking = async (req: Request, res: Response) => {
   const result = await bookingService.createBookingIntoDB(req.body, req.user.id);

   sendResponse(res, {
      statusCode: 201,
      message: 'Tickets booked successfully',
      data: result,
   });
};

const getMyBookings = async (req: Request, res: Response) => {
   const result = await bookingService.getMyBookingsFromDB(req.user.id);

   sendResponse(res, {
      statusCode: 200,
      message: 'Bookings retrieved successfully',
      data: result,
   });
};

const cancelBooking = async (req: Request, res: Response) => {
   const id = Number(req.params.id);

   if (!Number.isInteger(id) || id < 1) {
      throw new AppError(400, 'Invalid booking id');
   }

   const result = await bookingService.cancelBookingIntoDB(id, req.user.id);

   sendResponse(res, {
      statusCode: 200,
      message: 'Booking cancelled successfully',
      data: result,
   });
};

export const bookingController = {
   createBooking,
   getMyBookings,
   cancelBooking,
};
