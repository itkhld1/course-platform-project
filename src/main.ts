import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SeederService } from './seeder/seeder.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Seed the database in development
  if (process.env.NODE_ENV !== 'production') {
    const seeder = app.get(SeederService);
    await seeder.seed();
  }

  // Enable CORS
  app.enableCors({
    origin: '*', // Be more specific in production!
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  });

  // Set Global Prefix
  app.setGlobalPrefix('api');

  // Use Global Validation Pipe
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();