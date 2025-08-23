import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Pino Logger
  app.useLogger(app.get(Logger));

  app.enableCors({
    origin: '*', // your React app URL
    credentials: false, // if you send cookies or auth headers
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('NestJS Bare Minimum API')
    .setDescription('API documentation for the bare minimum NestJS app')
    .setVersion('1.0')
    .addTag('default')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // 'api' is the path for Swagger UI

  await app.listen(3000);
  console.log("App listening on ", "http://localhost:3000")
}
bootstrap();
