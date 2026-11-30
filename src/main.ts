import { Logger } from '@nestjs/common';
import { createApp } from './create-app';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await createApp();

  const port = parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '0.0.0.0';

  await app.listen(port, host);

  logger.log(`Student Education API at http://localhost:${port}/api/v1`);
  logger.log(`Swagger at http://localhost:${port}/api/docs`);

  if (module.hot) {
    module.hot.accept();
    module.hot.dispose(() => app.close());
  }
}

declare const module: {
  hot?: {
    accept: () => void;
    dispose: (cb: () => void) => void;
  };
};

void bootstrap();
