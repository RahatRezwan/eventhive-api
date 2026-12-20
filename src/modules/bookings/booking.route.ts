import { Router } from 'express';
import auth from '../../middleware/auth';
import validateRequest from '../../middleware/validateRequest';
import { USER_ROLES } from '../../const';
import { bookingController } from './booking.controller';
import { bookingValidation } from './booking.validation';

const router = Router();

router.post(
   '/',
   auth(USER_ROLES.ATTENDEE, USER_ROLES.ORGANIZER),
   validateRequest(bookingValidation.createBookingSchema),
   bookingController.createBooking,
);
router.get('/', auth(), bookingController.getMyBookings);
router.patch('/:id/cancel', auth(), bookingController.cancelBooking);

export const bookingRoute = router;
