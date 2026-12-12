import { Test, TestingModule } from '@nestjs/testing';
import { MonitorController } from '../src/monitor/monitor.controller.js';
import { MonitorService } from '../src/monitor/monitor.service.js';
import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { startTestContainers } from './helpers/setup-database.js';
import { drizzle } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB, DatabaseModule } from '../src/database/database.module.js';
import { Pool } from 'pg';

describe('MonitorController', () => {
  let monitorController: MonitorController;
  let dependencies: Awaited<ReturnType<typeof startTestContainers>> | undefined;

  beforeAll(async () => {
    dependencies = await startTestContainers();
    process.env.DATABASE_URL = dependencies.databaseUrl;
    const { DatabaseModule } =
      await import('../src/database/database.module.js');
    const app: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
      controllers: [MonitorController],
      providers: [MonitorService],
    }).compile();
    monitorController = app.get<MonitorController>(MonitorController);
  });

  it('should return status ok with health endpint', async () => {
    const result = await monitorController.checkHealth();
    expect(result).toEqual({
      status: 'ok',
    });
  });

  it('should return truen with working db connection', async () => {
    const result = await monitorController.checkDatabaseConnection();
    expect(result).toBeTruthy();
  });

  it('should return 503 with failing db connection', async () => {
    const brokenPoll = new Pool({
      connectionString: 'postgresql://postgres:postgres@127.0.0.1:1/slotly',
      connectionTimeoutMillis: 1000,
    });
    const brokenClient = drizzle({ client: brokenPoll });
    const broekenApp: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      controllers: [MonitorController],
      providers: [MonitorService],
    })
      .overrideProvider(DRIZZLE_DB)
      .useValue(brokenClient)
      .compile();

    const brokenMonitorContoller =
      broekenApp.get<MonitorController>(MonitorController);

    try {
      await expect(
        brokenMonitorContoller.checkDatabaseConnection(),
      ).rejects.toThrow(ServiceUnavailableException);
    } finally {
      await broekenApp.close();
      await brokenPoll.end();
    }
  });
});
