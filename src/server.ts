import config from './config';
import app from './app';
import { initDB } from './db';

const main = async () => {
   try {
      await initDB();

      app.listen(config.port, () => {
         console.log(`Server is running on port ${config.port}`);
      });
   } catch (error) {
      console.error('Failed to start server', error);
      process.exit(1);
   }
};

main();
