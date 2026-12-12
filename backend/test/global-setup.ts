import { startTestContainers } from './helpers/setup-database.js';
import type { TestProject } from 'vitest/node';

let dependencies: Awaited<ReturnType<typeof startTestContainers>> | undefined;

const setup = async (project: TestProject) => {
  dependencies = await startTestContainers();
  project.provide('DATABASE_URL', dependencies.databaseUrl);
  project.provide('REDIS_URL', dependencies.redisUrl);
};

const teardown = async () => {
  await dependencies?.stop();
};

declare module 'vitest' {
  export interface ProvidedContext {
    DATABASE_URL: string;
    REDIS_URL: string;
  }
}

export { setup, teardown };
