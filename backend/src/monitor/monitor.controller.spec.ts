import { Test, TestingModule } from '@nestjs/testing';
import { MonitorController } from './monitor.controller.js';
import { MonitorService } from './monitor.service.js';
import { ServiceUnavailableException } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { ConfigModule } from '@nestjs/config';

describe('MonitorController', () => {
  let monitorController: MonitorController;

  beforeAll(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), DatabaseModule],
      controllers: [MonitorController],
      providers: [MonitorService],
    }).compile();
    monitorController = app.get<MonitorController>(MonitorController);
  });

  it('should return status ok with working db connection', async () => {
    const result = await monitorController.checkDatabaseConnection();
    expect(result).toEqual({
      status: 'ok',
    });
  });

  it('should return 503 with failing db connection', async () => {
    const result = await monitorController.checkDatabaseConnection();
    expect(result).rejects.toThrow(ServiceUnavailableException);
  });
});
