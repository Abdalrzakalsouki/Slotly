import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';

export async function startTestContainers() {
  const postgres = await new PostgreSqlContainer('postgres:18-alpine')
    .withDatabase('myapp')
    .withUsername('postgres')
    .withPassword('postgres')
    .start();
  try {
    const redis = await new RedisContainer('redis:8').start();
    return {
      databaseUrl: postgres.getConnectionUri(),
      redisUrl: redis.getConnectionUrl(),
      async stop() {
        try {
          await redis.stop();
        } finally {
          await postgres.stop();
        }
      },
    };
  } catch (error) {
    await postgres.stop().catch(() => undefined);
    throw error;
  }
}
