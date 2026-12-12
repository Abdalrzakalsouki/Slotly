import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import { Client } from 'pg';
import { expect, inject } from 'vitest';

describe('start nestjs with fresh database', () => {
  let app: INestApplication | undefined;
  let client: Client | undefined;

  beforeAll(async () => {
    process.env.DATABASE_URL = inject('DATABASE_URL');
    process.env.REDIS_URL = inject('REDIS_URL');

    const { AppModule } = await import('../src/app.module.js');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();

    client = new Client(inject('DATABASE_URL'));
    await client.connect();
  }, 60_000);

  afterAll(async () => {
    try {
      await app?.close();
    } finally {
      try {
        await client?.end();
      } finally {
        delete process.env.DATABASE_URL;
        delete process.env.REDIS_URL;
      }
    }
  });

  it('check if nestjs app is defiend', () => {
    expect(app).toBeDefined();
  });

  it('verify database connection', async () => {
    const result = await client?.query('select 1 as ok');
    expect(result?.rows[0]?.ok).toBe(1);
  });
});
