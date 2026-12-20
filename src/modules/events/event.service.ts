import { pool } from '../../db';
import AppError from '../../utils/AppError';
import type { IEvent } from './event.interface';

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
   const { title, description, category, date, location, total_seats, price } = payload;

   const result = await pool.query(
      `
      INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
      `,
      [title, description, category, date, location, total_seats, total_seats, price, organizerId],
   );

   return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
   if (search) {
      const result = await pool.query(
         `
         SELECT * FROM events
         WHERE title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC
         `,
         [`%${search}%`],
      );

      return result.rows;
   }

   const result = await pool.query('SELECT * FROM events ORDER BY created_at DESC');

   return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
   const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
   const event = eventResult.rows[0];

   if (!event) {
      throw new AppError(404, 'Event not found');
   }

   const organizerResult = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [
      event.organizer_id,
   ]);

   event.organizer = organizerResult.rows[0];

   return event;
};

const updateEventIntoDB = async (id: number, payload: Partial<IEvent>, userId: number) => {
   if (Object.keys(payload).length === 0) {
      throw new AppError(400, 'Please provide at least one field to update');
   }

   const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
   const event = eventResult.rows[0];

   if (!event) {
      throw new AppError(404, 'Event not found');
   }

   if (event.organizer_id !== userId) {
      throw new AppError(403, 'You can only update your own events');
   }

   const fields: string[] = [];
   const values: unknown[] = [];

   for (const [key, value] of Object.entries(payload)) {
      values.push(value);
      fields.push(`${key} = $${values.length}`);
   }

   if (payload.total_seats !== undefined) {
      const soldResult = await pool.query(
         `
         SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'
         `,
         [id],
      );

      const soldTickets = Number(soldResult.rows[0].sold);
      const availableSeats = payload.total_seats - soldTickets;

      if (availableSeats < 0) {
         throw new AppError(400, `Total seats cannot be less than ${soldTickets} tickets already sold`);
      }

      values.push(availableSeats);
      fields.push(`available_seats = $${values.length}`);
   }

   values.push(id);

   const result = await pool.query(
      `
      UPDATE events
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${values.length}
      RETURNING *
      `,
      values,
   );

   return result.rows[0];
};

const deleteEventFromDB = async (id: number, userId: number) => {
   const eventResult = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
   const event = eventResult.rows[0];

   if (!event) {
      throw new AppError(404, 'Event not found');
   }

   if (event.organizer_id !== userId) {
      throw new AppError(403, 'You can only delete your own events');
   }

   const bookingResult = await pool.query(
      `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
   );

   if (bookingResult.rows.length > 0) {
      throw new AppError(400, 'Cannot delete an event that has confirmed bookings');
   }

   await pool.query('DELETE FROM events WHERE id = $1', [id]);

   return null;
};

export const eventService = {
   createEventIntoDB,
   getAllEventsFromDB,
   getSingleEventFromDB,
   updateEventIntoDB,
   deleteEventFromDB,
};
