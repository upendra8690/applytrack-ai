import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { loadConfig } from './config/env.js';

async function start() {
  const config = loadConfig();

  // Fails fast if MongoDB is unreachable, with a message that never includes the password.
  await connectDatabase(config.mongoUri);

  const server = createApp(config).listen(config.port, () => {
    console.log(`ApplyTrack AI API listening on port ${config.port} (${config.nodeEnv})`);
  });

  // On Render, the platform sends SIGTERM before it stops the service. Closing cleanly lets in-flight requests finish.
  const shutdown = (signal) => {
    console.log(`${signal} received. Closing the server.`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
});
