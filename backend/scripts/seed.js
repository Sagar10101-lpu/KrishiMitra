const { connectDatabase, disconnectDatabase } = require('../config/db');
const { seedDatabase } = require('./seedData');

async function run() {
  try {
    const dbInfo = await connectDatabase();
    if (dbInfo.mode === 'memory-fallback') {
      console.warn('[Seed] Note: Local MongoDB daemon was not running; seed ran against temporary memory DB.');
    }
    const result = await seedDatabase({ force: true });
    console.log('[Seed] Completed:', result);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

run();
