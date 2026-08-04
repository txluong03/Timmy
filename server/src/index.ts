import 'dotenv/config';
import { app } from './app';
import { logger } from './lib/logger';

const PORT = Number(process.env.PORT ?? 4001);

app.listen(PORT, () => {
  logger.info(`Tăm Cay Timmy API đang chạy tại http://localhost:${PORT}/api/v1`);
});
