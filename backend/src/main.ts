import { cleanupOpenApiDoc } from 'nestjs-zod';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AppModule } from './app.module.js';
import { Logger } from 'pino-nestjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ConfigService } from '@nestjs/config';
import { ENV } from './config/env.schema.js';

async function bootstrap() {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter(),

    {
      routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
      bufferLogs: true,
    },
  );
  const config = app.get(ConfigService<ENV, true>);

  app.useLogger(app.get(Logger));

  const appInfo = JSON.parse(
    readFileSync(join(process.cwd(), 'package.json'), 'utf8'),
  ) as {
    name?: string;
    description?: string;
    version?: string;
  };

  const openAPIConfig = new DocumentBuilder()
    .setTitle(`${appInfo.name || 'Slotly'} API`)
    .setDescription(appInfo.description || 'Booking API')
    .setVersion(appInfo.version || '1.0')
    .addBearerAuth()
    .build();

  const documentFactory = () => {
    const docs = SwaggerModule.createDocument(app, openAPIConfig);
    return cleanupOpenApiDoc(docs);
  };

  SwaggerModule.setup('docs', app, documentFactory, {
    jsonDocumentUrl: 'docs-json',
  });

  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
