import { createApp } from './app';
import { config } from './config';
import { openDatabase } from './db/connection';

const app = createApp(openDatabase(config.dbPath));
app.listen(config.port, () => {
  console.log(`API listening on port ${config.port}`);
});
