import { Router } from 'express';
import auth from '../../middleware/auth';
import validateRequest from '../../middleware/validateRequest';
import { USER_ROLES } from '../../const';
import { eventController } from './event.controller';
import { eventValidation } from './event.validation';

const router = Router();

router.post(
   '/',
   auth(USER_ROLES.ORGANIZER),
   validateRequest(eventValidation.createEventSchema),
   eventController.createEvent,
);
router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getSingleEvent);
router.patch(
   '/:id',
   auth(USER_ROLES.ORGANIZER),
   validateRequest(eventValidation.updateEventSchema),
   eventController.updateEvent,
);
router.delete('/:id', auth(USER_ROLES.ORGANIZER), eventController.deleteEvent);

export const eventRoute = router;
