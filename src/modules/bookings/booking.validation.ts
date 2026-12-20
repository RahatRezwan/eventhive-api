import { z } from 'zod';

const createBookingSchema = z.object({
   event_id: z.number().int().min(1, 'Event id must be a positive number'),
   tickets_booked: z.number().int().min(1, 'Must be at least 1'),
});

export const bookingValidation = {
   createBookingSchema,
};
