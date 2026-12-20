import { Router } from 'express';
import validateRequest from '../../middleware/validateRequest';
import { authController } from './auth.controller';
import { authValidation } from './auth.validation';

const router = Router();

router.post('/signup', validateRequest(authValidation.signupSchema), authController.signupUser);
router.post('/login', validateRequest(authValidation.loginSchema), authController.loginUser);

export const authRoute = router;
