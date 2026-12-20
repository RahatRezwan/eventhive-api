import type { Request, Response } from 'express';
import AppError from '../../utils/AppError';
import sendResponse from '../../utils/sendResponse';
import { eventService } from './event.service';

const createEvent = async (req: Request, res: Response) => {
   const result = await eventService.createEventIntoDB(req.body, req.user.id);

   sendResponse(res, {
      statusCode: 201,
      message: 'Event created successfully',
      data: result,
   });
};

const getAllEvents = async (req: Request, res: Response) => {
   const search = req.query.search as string | undefined;
   const result = await eventService.getAllEventsFromDB(search);

   sendResponse(res, {
      statusCode: 200,
      message: 'Events retrieved successfully',
      data: result,
   });
};

const getSingleEvent = async (req: Request, res: Response) => {
   const id = Number(req.params.id);

   if (!Number.isInteger(id) || id < 1) {
      throw new AppError(400, 'Invalid event id');
   }

   const result = await eventService.getSingleEventFromDB(id);

   sendResponse(res, {
      statusCode: 200,
      message: 'Event retrieved successfully',
      data: result,
   });
};

const updateEvent = async (req: Request, res: Response) => {
   const id = Number(req.params.id);

   if (!Number.isInteger(id) || id < 1) {
      throw new AppError(400, 'Invalid event id');
   }

   const result = await eventService.updateEventIntoDB(id, req.body, req.user.id);

   sendResponse(res, {
      statusCode: 200,
      message: 'Event updated successfully',
      data: result,
   });
};

const deleteEvent = async (req: Request, res: Response) => {
   const id = Number(req.params.id);

   if (!Number.isInteger(id) || id < 1) {
      throw new AppError(400, 'Invalid event id');
   }

   const result = await eventService.deleteEventFromDB(id, req.user.id);

   sendResponse(res, {
      statusCode: 200,
      message: 'Event deleted successfully',
      data: result,
   });
};

export const eventController = {
   createEvent,
   getAllEvents,
   getSingleEvent,
   updateEvent,
   deleteEvent,
};
