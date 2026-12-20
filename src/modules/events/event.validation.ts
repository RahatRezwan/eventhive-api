import { z } from 'zod';

const createEventSchema = z.object({
   title: z.string().trim().min(1, 'Title is required'),
   description: z.string().trim().min(1, 'Description is required'),
   category: z.string().trim().min(1, 'Category is required'),
   date: z.string().refine((value) => !isNaN(Date.parse(value)), 'Date must be a valid date'),
   location: z.string().trim().min(1, 'Location is required'),
   total_seats: z.number().int().min(1, 'Total seats must be greater than 0'),
   price: z.number().min(0, 'Price must be 0 or greater'),
});

const updateEventSchema = createEventSchema.partial();

export const eventValidation = {
   createEventSchema,
   updateEventSchema,
};
