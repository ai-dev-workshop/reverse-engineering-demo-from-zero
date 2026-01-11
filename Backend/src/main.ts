import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as qs from 'qs';
import { Express } from 'express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  // QS query parser konfiguráció (rooms[gte]=1 -> { rooms: { gte: "1" } })
  const expressApp = app.getHttpAdapter().getInstance() as Express;
  expressApp.set('query parser', (str: string) => qs.parse(str));
  expressApp.set('query parser', (str: string) => qs.parse(str));

  // Engedélyezi a CORS-t, de *csak* a fejlesztői Angular alkalmazásod számára.
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true, // Engedélyezi a sütik (cookies) küldését, ha szükséged van rá
  });

  const config = new DocumentBuilder()
    .setTitle('Node.js Workshop API')
    .setDescription('The Node.js Workshop API description')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
