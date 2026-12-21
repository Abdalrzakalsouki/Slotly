import {
  ZodValidationPipe,
  ZodSerializerInterceptor,
  ZodSerializationException,
} from 'nestjs-zod';
import {
  APP_PIPE,
  APP_INTERCEPTOR,
  APP_FILTER,
  BaseExceptionFilter,
} from '@nestjs/core';
import { ZodError } from 'zod';
import {
  Module,
  HttpException,
  ArgumentsHost,
  Logger,
  Catch,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './config/env.schema.js';
import { LoggerModule } from 'pino-nestjs';
import { MonitorModule } from './monitor/monitor.module.js';
import { DatabaseModule } from './database/database.module.js';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { parseRequestId } from './config/requestId.schema.js';
import { ENV } from './config/env.schema.js';

@Catch(HttpException)
class HttpExceptionFilter extends BaseExceptionFilter {
  private logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    if (exception instanceof ZodSerializationException) {
      const zodError = exception.getZodError();

      if (zodError instanceof ZodError) {
        this.logger.error(`ZodSerializationException: ${zodError.message}`);
      }
    }

    super.catch(exception, host);
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService<ENV, true>],
      providers: [],
      useFactory: (config: ConfigService) => {
        const nodeEnv = config.get('NODE_ENV');
        return {
          pinoHttp: {
            genReqId: (req, res) => {
              const headerId = parseRequestId(req.headers['x-request-id']);
              const id = headerId ?? randomUUID();
              res.setHeader('X-Request-Id', id);
              return id;
            },
            transport:
              nodeEnv !== 'production' ? { target: 'pino-pretty' } : undefined,
            redact: [
              'req.headers.authorization',
              'req.headers.cookie',
              'res.headers["set-cookie"]',
            ],
          },
        };
      },
    }),
    DatabaseModule,
    MonitorModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
