import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Setup Swagger Configuration
  const config = new DocumentBuilder()
    .setTitle('AI Voice Agent API')
    .setDescription('The core API for our RAG-powered Voice Agent')
    .setVersion('1.0')
    .addBearerAuth() // This allows you to test JWT tokens!
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // 2. Setup the UI route
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  console.log(`Application is running on: http://localhost:3000/api`);
}
bootstrap();
