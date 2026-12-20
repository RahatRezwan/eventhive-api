import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import logger from './middleware/logger';
import notFound from './middleware/notFound';
import globalErrorHandler from './middleware/globalErrorHandler';
import { authRoute } from './modules/auth/auth.route';
import { eventRoute } from './modules/events/event.route';
import { bookingRoute } from './modules/bookings/booking.route';

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use(logger);

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);

app.get('/', (req: Request, res: Response) => {
   res.status(200).json({
      success: true,
      message: 'EventHive API is running',
   });
});

app.use(notFound);
app.use(globalErrorHandler);

export default app;
