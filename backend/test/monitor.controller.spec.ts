import { Test, TestingModule } from '@nestjs/testing';
import { MonitorController } from '../src/monitor/monitor.controller.js';
import { MonitorService } from '../src/monitor/monitor.service.js';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB, DatabaseModule } from '../src/database/database.module.js';
import { Pool } from 'pg';
import { inject } from 'vitest';
import { App } from 'supertest/types.js';
import request from 'supertest';

describe('MonitorController', () => {
  let app: INestApplication<App>;
  let module: TestingModule | undefined;

  beforeAll(async () => {
    process.env.DATABASE_URL = inject('DATABASE_URL');
    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
      controllers: [MonitorController],
      providers: [MonitorService],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await module?.close();
    await module?.get(DRIZZLE_DB).$client.end();
  });

  it('/health (GET)', async () => {
    return request(app.getHttpServer()).get('/health').expect(200).expect({
      status: 'ok',
    });
  });

  it('/ready (GET)', async () => {
    return request(app.getHttpServer()).get('/ready').expect(200);
  });

  it('/ready (GET) 503', async () => {
    const brokenPool = new Pool({
      connectionString: 'postgresql://postgres:postgres@127.0.0.1:1/slotly',
      connectionTimeoutMillis: 1000,
    });
    const brokenClient = drizzle({ client: brokenPool });
    const brokenModule: TestingModule = await Test.createTestingModule({
      imports: [DatabaseModule],
      controllers: [MonitorController],
      providers: [MonitorService],
    })
      .overrideProvider(DRIZZLE_DB)
      .useValue(brokenClient)
      .compile();

    const brokenApp: INestApplication<App> =
      brokenModule.createNestApplication();
    await brokenApp.init();
    brokenApp.useLogger(false);

    try {
      const res = await request(brokenApp.getHttpServer())
        .get('/ready')
        .expect(503);

      const payload = `${res.text ?? ''} ${JSON.stringify(res.body ?? {})}`;
      expect(payload).not.toMatch(/postgres/i);
      expect(payload).not.toMatch(/password/i);
      expect(payload).not.toMatch(inject('DATABASE_URL'));
    } finally {
      await brokenPool.end();
      await brokenApp.close();
    }
  });
});
