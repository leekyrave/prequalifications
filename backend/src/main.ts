import {NestFactory} from "@nestjs/core";
import {AppModule} from "./app.module";
import {ValidationPipe} from "@nestjs/common";
import {DocumentBuilder, SwaggerModule} from "@nestjs/swagger";
import expressBasicAuth from "express-basic-auth";
import helmet from "helmet";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix("api");
    app.use(helmet());
    app.enableCors({
        origin: [
            process.env.CORS_URLS,
            'http://localhost:5173',
            'http://localhost',
            'http://localhost:80',
        ],
    });

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
        })
    );

    app.use(['/api/docs'], expressBasicAuth({
        challenge: true,
        users: {
            [process.env.SWAGGER_USER as string]: process.env.SWAGGER_PASSWORD as string,
        },
    }));

    const config = new DocumentBuilder().setTitle("SkyfiStack").setDescription("The SkyfiStack API description").setVersion("1.0").build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api/docs", app, document);
    await app.listen(process.env.APP_PORT ?? 3000);

    console.log(`Application is running on: ${await app.getUrl()}`);
    console.log(`Swagger is running on: ${await app.getUrl()}/api/docs`);
}

void bootstrap();
