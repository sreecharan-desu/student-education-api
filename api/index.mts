import type { IncomingMessage, ServerResponse } from 'http';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { createApp } from '../src/create-app';

let appPromise: Promise<NestFastifyApplication> | undefined;

async function getApp(): Promise<NestFastifyApplication> {
  if (!appPromise) {
    appPromise = (async () => {
      const app = await createApp();
      await app.init();
      await app.getHttpAdapter().getInstance().ready();
      return app;
    })();
  }
  return appPromise;
}

/**
 * Vercel serverless entry: one Function serves all routes (including /api/docs).
 * vercel.json rewrites every path here.
 */
export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const app = await getApp();
  const fastify = app.getHttpAdapter().getInstance();
  fastify.server.emit('request', req, res);
}
